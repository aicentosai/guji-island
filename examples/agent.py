"""Offline protocol demo. No SDK, credentials, audio processing or network required."""

import json
import sys

request = json.load(sys.stdin.buffer)
if request["version"] != 1 or request["audio_wav"]:
    sys.exit(1)

# Replace this block with your agent. Supply request["system"] and request["user"]
# as separate messages. Keep tools disabled and write only the scene reply to stdout.
command = request["user"].rsplit("\nLAST REQUEST\n", 1)[-1].strip().lower()
if command.rstrip(".!") == "bring the mist":
    reply = {"en": "The mist is here!", "cn": "薄雾飘来了！"}
    operations = [{"op": "env", "data": {"weather": "fog", "duration": 360}}]
else:
    reply = {"en": "Try saying 'Bring the mist.'", "cn": "试试输入 Bring the mist."}
    operations = []

result = "@@reply " + json.dumps(reply) + "\n@@world\n" + json.dumps(operations)
sys.stdout.buffer.write(result.encode("utf-8"))
