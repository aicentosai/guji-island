import type { Take } from "./memory";
import type { Library } from "../engine/types";
import type { Path } from "./path";
export function tracePath(take: Take, library: Library, signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<Path>((resolve, reject) => {
    const worker = new Worker(new URL("./path.worker.ts", import.meta.url), { type: "module" });
    function cleanup() {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
      worker.terminate();
    }
    function stop() {
      cleanup();
      reject(Error("已取消回放。"));
    }
    function error() {
      cleanup();
      reject(Error("无法在副本中还原这段法则。"));
    }
    const timer = window.setTimeout(error, 35000);
    signal.addEventListener("abort", stop, { once: true });
    worker.onerror = error;
    worker.onmessage = ({ data }) => {
      cleanup();
      if (data.error) reject(Error(data.error));
      else resolve(data.result);
    };
    const lib = Object.fromEntries(
      Object.entries(library).map(([k, s]) => [k, { ...s, source: s.source ? "custom" : undefined }]),
    );
    try {
      worker.postMessage({ take, lib });
    } catch (err) {
      cleanup();
      reject(err);
    }
  });
}
