"""A Chat Completions adapter speaking the same stdio protocol as custom agents."""

import http.client
import json
import os
import sys
from urllib.parse import urlsplit

ERRORS = {
    10: "无法连接 AI 服务，请检查地址、证书和网络。",
    11: "AI 服务拒绝授权，请检查服务端密钥和模型权限。",
    12: "AI 服务限流或额度不足，请稍后再试。",
    13: "AI 服务拒绝了请求，请检查模型、输入长度和语音支持。",
    14: "AI 服务未返回可用的完整文本。",
}


def endpoint():
    try:
        url = urlsplit(os.environ.get("GENESIS_API_URL", ""))
        local = url.hostname in ("localhost", "127.0.0.1", "::1")
        if (
            not url.hostname
            or url.username is not None
            or url.query
            or url.fragment
            or url.scheme not in (("http", "https") if local else ("https",))
            or not url.path
            or url.port == 0
            or not os.getenv("GENESIS_MODEL", "").strip()
        ):
            raise ValueError
        return url
    except ValueError:
        raise ValueError(
            "请设置 GENESIS_MODEL 和完整的 GENESIS_API_URL。非本机地址须使用 HTTPS，不能包含凭据、查询串或锚点。"
        ) from None


def main():
    url = endpoint()
    packet = json.load(sys.stdin.buffer)
    content = packet["user"]
    if packet["audio_wav"]:
        content = [
            {"type": "text", "text": content},
            {
                "type": "input_audio",
                "input_audio": {"format": "wav", "data": packet["audio_wav"]},
            },
        ]
    body = json.dumps(
        {
            "model": os.environ["GENESIS_MODEL"],
            "messages": [
                {"role": "system", "content": packet["system"]},
                {"role": "user", "content": content},
            ],
            "stream": False,
        },
        ensure_ascii=False,
    ).encode()
    headers = {"Content-Type": "application/json"}
    if key := os.getenv("GENESIS_API_KEY"):
        headers["Authorization"] = f"Bearer {key}"
    # Never follow redirects with credentials or scene data.
    client = (
        http.client.HTTPSConnection
        if url.scheme == "https"
        else http.client.HTTPConnection
    )
    conn = client(url.hostname, url.port, timeout=600)
    try:
        conn.request("POST", url.path, body, headers)
        response = conn.getresponse()
        if response.status in (401, 403):
            return 11
        if response.status == 429:
            return 12
        if response.status != 200:
            return 13
        choice = json.loads(response.read(2_000_000))["choices"][0]
        text = choice["message"]["content"]
        if choice.get("finish_reason") not in (None, "stop") or not isinstance(
            text, str
        ):
            return 14
        sys.stdout.buffer.write(text.encode())
    except (OSError, http.client.HTTPException):
        return 10
    except (ValueError, TypeError, KeyError, IndexError, AttributeError):
        return 14
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
