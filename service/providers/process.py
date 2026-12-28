"""Run a trusted adapter without a shell. Input and output never go into argv or logs."""

import json
import os
import signal
import subprocess
import sys
import threading
import time
from pathlib import Path

from . import LIMITS, ProviderError
from .chat import ERRORS


def command():
    try:
        args = json.loads(os.environ.get("GENESIS_AGENT", ""))
    except ValueError:
        args = None
    if (
        not isinstance(args, list)
        or not args
        or not all(isinstance(v, str) and v and "\0" not in v for v in args)
    ):
        raise ProviderError("GENESIS_AGENT 需要填写 JSON 命令数组。")
    return args


def generate(packet, check, *, chat):
    keys = {
        "PATH",
        "HOME",
        "USERPROFILE",
        "SYSTEMROOT",
        "LANG",
        "TMPDIR",
        "TEMP",
        "TMP",
    }
    if chat:
        args = [sys.executable, "-I", str(Path(__file__).with_name("chat.py"))]
        keys.update(
            {"GENESIS_API_URL", "GENESIS_API_KEY", "GENESIS_MODEL", "SSL_CERT_FILE"}
        )
    else:
        args = command()
        keys.update(k for k in os.environ if k.startswith("GENESIS_AGENT_"))
    env = {k: os.environ[k] for k in keys if k in os.environ}
    try:
        proc = subprocess.Popen(
            args,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            env=env,
            start_new_session=os.name == "posix",
        )
    except OSError:
        raise ProviderError("无法启动适配器，请检查命令路径和执行权限。") from None

    # Pump both pipes while the request thread checks for disconnects and enforces limits.
    cap = 4 * LIMITS["response"]
    output = bytearray()
    finished = threading.Event()

    def write():
        try:
            with proc.stdin:
                proc.stdin.write(
                    json.dumps(packet, ensure_ascii=False).encode() + b"\n"
                )
        except OSError:
            pass

    def read():
        try:
            with proc.stdout:
                output.extend(proc.stdout.read(cap + 1))
        finally:
            finished.set()

    deadline = time.monotonic() + LIMITS["generationSeconds"]
    try:
        threading.Thread(target=read, daemon=True).start()
        threading.Thread(target=write, daemon=True).start()
        while True:
            check()
            if time.monotonic() >= deadline:
                raise ProviderError("创作超时，已停止等待。")
            if finished.wait(0.2):
                if len(output) > cap:
                    raise ProviderError("创作结果太长，请分步描述。")
                try:
                    code = proc.wait(timeout=0.2)
                    break
                except subprocess.TimeoutExpired:
                    continue
    finally:
        if proc.poll() is None:
            if os.name == "posix":
                try:
                    os.killpg(proc.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            else:
                proc.kill()
            proc.wait()
    if code:
        if chat and code in ERRORS:
            raise ProviderError(ERRORS[code])
        raise ProviderError("适配器没有完成创作，请检查服务端配置。")
    try:
        text = output.decode("utf-8").strip()
    except UnicodeError:
        raise ProviderError("创作结果需要使用 UTF-8。") from None
    if not text or len(text) > LIMITS["response"]:
        raise ProviderError("创作结果为空或超出长度限制。")
    return text
