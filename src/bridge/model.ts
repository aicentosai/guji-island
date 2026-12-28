import { Shape, type Packet } from "./shape";
export class Creation extends Shape {
  worker = new Worker(new URL("./vm.worker.ts", import.meta.url), {
    type: "module",
  });
  frame: Record<string, unknown> = {};
  time = 0;
  pending = false;
  closed = false;
  ticking = false;
  timer = 0;

  onFailure: (m: string) => void = () => {};
  private paintDone?: () => void;
  painted() {
    if (this.pending && !this.closed)
      return new Promise<void>((resolve) => {
        this.paintDone = resolve;
      });
  }
  private settled() {
    this.paintDone?.();
    this.paintDone = undefined;
  }
  async load(source: string, signal: AbortSignal) {
    return new Promise<this>((resolve, reject) => {
      const abort = () => {
        this.dispose();
        reject(Error("已取消"));
      };
      if (signal.aborted) return abort();
      signal.addEventListener("abort", abort, { once: true });
      const fail = (m: string) => {
        clearTimeout(this.timer);
        this.worker.terminate();
        this.closed = true;
        this.settled();
        signal.removeEventListener("abort", abort);
        if (!this.ticking) {
          this.dispose();
          reject(Error(m));
        } else this.onFailure(m);
      };
      this.worker.onerror = (e) => {
        e.preventDefault();
        fail(e.message || "代码运行环境加载失败");
      };
      this.worker.onmessage = ({ data }: MessageEvent<Packet>) => {
        this.pending = false;
        clearTimeout(this.timer);
        try {
          if (data.error) throw Error(data.error);
          this.unpack(data);
          this.settled();
          // A single validated mesh packet is sufficient to show the creation.
          if (this.first) {
            this.first = false;
            this.ticking = true;
            signal.removeEventListener("abort", abort);
            resolve(this);
          }
        } catch (e) {
          fail(String(e).slice(0, 240));
        }
      };
      this.timer = window.setTimeout(() => fail("场景构建超时，已终止代码。"), 15000);
      this.worker.postMessage({ source });
    });
  }
  tick(dt: number) {
    if (this.closed || this.pending) return;
    this.time += dt;
    this.pending = true;
    this.worker.postMessage({ t: this.time, dt: this.frame });
    this.timer = window.setTimeout(
      () => this.worker.onerror?.(new ErrorEvent("error", { message: "动画计算超时，已暂停。" })),
      this.ticking ? 3500 : 6000,
    );
  }
  dispose() {
    this.settled();
    this.closed = true;
    clearTimeout(this.timer);
    this.worker.terminate();
    super.dispose();
  }
}
