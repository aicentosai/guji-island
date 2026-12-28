"""One isolated scene request per Codex app-server stdio session."""

import json
import os
import queue
import subprocess
import tempfile
import threading
import time
import tomllib
from pathlib import Path

from . import LIMITS, ProviderError

MODEL = os.getenv("GENESIS_MODEL", "").strip()


def fail(message):
    msg = str(message).lower()
    if any(k in msg for k in ("quota", "limit", "credit", "usage", "429")):
        raise ProviderError("Codex 当前额度不足或请求过于频繁，请稍后重试。")
    if any(
        k in msg for k in ("unauthorized", "login", "sign in", "401", "authenticat")
    ):
        raise ProviderError("请在 Codex 中重新登录 ChatGPT，然后再试。")
    if "audio" in msg:
        raise ProviderError("Codex 未能处理这段原声，请再录一次或改用文字。")
    if "model" in msg:
        raise ProviderError("Codex 没有接受本次模型请求，未切换其他模型。")
    raise ProviderError("Codex 请求没有完成，请检查网络和登录状态。")


def launch(cwd):
    cmd = [
        "codex",
        "app-server",
        "--listen",
        "stdio://",
    ]
    for feature in (
        "shell_tool",
        "unified_exec",
        "apps",
        "plugins",
        "hooks",
        "remote_plugin",
        "memories",
        "multi_agent",
    ):
        cmd += ["--disable", feature]
    cmd += [
        "--enable",
        "skip_host_skill_discovery",
        "-c",
        'web_search="disabled"',
        "-c",
        'model_provider="openai"',
        "-c",
        "project_doc_max_bytes=0",
    ]
    config = Path.home() / ".codex/config.toml"
    if config.exists():
        for server in tomllib.loads(config.read_text(encoding="utf-8")).get(
            "mcp_servers", {}
        ):
            cmd += ["-c", f"mcp_servers.{server}.enabled=false"]
    env = {
        k: v
        for k, v in os.environ.items()
        if k in ("HOME", "PATH", "TMPDIR", "USER", "LANG", "LOGNAME", "SHELL")
        or k.lower() in ("http_proxy", "https_proxy", "all_proxy", "no_proxy")
    }
    return subprocess.Popen(
        cmd,
        cwd=cwd,
        env=env,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
    )


def exchange(proc, deadline, check):
    messages = queue.Queue()

    def read():
        try:
            for line in proc.stdout:
                messages.put(json.loads(line))
        finally:
            messages.put(None)

    threading.Thread(target=read, daemon=True).start()

    def send(method, params, i=None):
        d = {"method": method, "params": params}
        if i is not None:
            d["id"] = i
        proc.stdin.write(json.dumps(d).encode() + b"\n")
        proc.stdin.flush()

    def receive():
        while time.monotonic() < deadline:
            check()
            try:
                ev = messages.get(timeout=0.3)
            except queue.Empty:
                continue
            if ev is None:
                raise ProviderError("Codex 本机服务已退出。")
            if "method" in ev and "id" in ev:
                raise ProviderError("咕叽岛只接受世界变更，已停止额外工具请求。")
            if ev.get("method") == "model/rerouted":
                raise ProviderError("Codex 尝试切换模型，已取消这次生成。")
            if ev.get("error"):
                fail(ev["error"])
            return ev
        raise ProviderError("Codex 超时了，请稍后再试。")

    def call(i, method, **params):
        send(method, params, i)
        while True:
            ev = receive()
            if ev.get("id") == i:
                return ev["result"]

    call(
        1,
        "initialize",
        clientInfo=dict(name="guji_island", title="Guji Island", version="0.2.0"),
        capabilities={"experimentalApi": True},
    )
    send("initialized", {})
    account = call(2, "account/read", refreshToken=False).get("account") or {}
    if account.get("type") != "chatgpt":
        raise ProviderError("需要在 Codex 里使用 ChatGPT 账号登录。")
    models = call(3, "model/list", limit=100)
    model = next((m for m in models["data"] if m["model"] == MODEL), None)
    if not model:
        raise ProviderError("当前 Codex 账号没有所选模型。")
    return model, call, receive


def generate(system, user, audio, check):
    with tempfile.TemporaryDirectory(prefix="guji-island-") as root:
        try:
            proc = launch(root)
        except OSError:
            raise ProviderError("无法启动 Codex，请检查 PATH 和配置。") from None
        try:
            model, call, receive = exchange(
                proc, time.monotonic() + LIMITS["generationSeconds"], check
            )
            items = [dict(type="text", text=user, text_elements=[])]
            if audio:
                if "audio" not in model.get("inputModalities", []):
                    raise ProviderError("所选模型不支持原声输入。")
                items.append(dict(type="audio", url="data:audio/wav;base64," + audio))
            session = call(
                4,
                "thread/start",
                model=MODEL,
                modelProvider="openai",
                cwd=root,
                approvalPolicy="never",
                sandbox="read-only",
                ephemeral=True,
                baseInstructions=system,
            )
            if (
                session.get("model") != MODEL
                or session.get("modelProvider") != "openai"
                or session.get("sandbox", {}).get("type") != "readOnly"
            ):
                raise ProviderError("Codex 返回的模型或运行环境与设置不符，已停止。")
            thread = session["thread"]["id"]
            call(5, "turn/start", threadId=thread, model=MODEL, input=items)
            final = ""
            deltas = ""
            while True:
                ev = receive()
                p = ev.get("params", {})
                kind = ev.get("method", "")
                if kind == "error" and not p.get("willRetry"):
                    fail(p.get("error"))
                if p.get("threadId") != thread:
                    continue
                if kind == "item/agentMessage/delta":
                    token = p.get("delta", "")
                    deltas += token
                    if len(deltas) > LIMITS["response"]:
                        raise ProviderError(
                            "本轮返回的代码过多。原作品已保留，请分步修改。"
                        )
                    yield {"delta": token}
                elif kind == "item/completed" and p["item"]["type"] == "agentMessage":
                    final = p["item"]["text"]
                elif kind == "turn/completed":
                    if p["turn"]["status"] != "completed":
                        fail(p["turn"].get("error"))
                    if len(final) > LIMITS["response"]:
                        raise ProviderError("本轮返回的代码过多，原作品已保留。")
                    if not deltas and final:
                        yield {"delta": final}
                    if not (deltas or final):
                        raise ProviderError("Codex 没有返回场景指令。")
                    yield {"done": True, "final": final or deltas}
                    return
        finally:
            proc.stdin.close()
            try:
                proc.wait(timeout=0.6)
            except subprocess.TimeoutExpired:
                proc.terminate()
                try:
                    proc.wait(timeout=1)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()
