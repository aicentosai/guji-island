"""Local English recognizer for the scene's immediate responses. No audio on disk."""

import os
from concurrent.futures import ThreadPoolExecutor
from threading import BoundedSemaphore

os.environ.setdefault("HF_HUB_OFFLINE", "1")
pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix="room-speech")
slots = BoundedSemaphore(2)


def recognize(data):
    import mlx_whisper
    import numpy as np

    x = np.frombuffer(data, dtype="<i2").astype(np.float32) / 32768
    if len(x) < 2000:
        return ""
    result = mlx_whisper.transcribe(
        x,
        path_or_hf_repo="./speech",
        language="en",
        temperature=0.0,
        condition_on_previous_text=False,
        without_timestamps=True,
        sample_len=65,
    )
    return result["text"].strip()[:400]


def process(data):
    if not slots.acquire(False):
        return ""
    try:
        return pool.submit(recognize, data).result(timeout=8)
    finally:
        slots.release()


def warmup():
    pool.submit(recognize, bytes(32000))
