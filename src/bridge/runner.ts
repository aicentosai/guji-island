import { jobs, lawError } from "../engine/rules";
import type { World, Law, Report } from "../engine/types";
export class Runner {
  private worker?: Worker;
  private seq = 0;
  private kill?: () => void;
  exec(w: World, compile?: Law[]) {
    if (!compile && !w.laws.some((l) => l.on)) return Promise.resolve<Report[]>([]);
    const jobsNow = compile ? compile.map(({ code, id }) => ({ code, id })) : jobs(w);
    const seq = ++this.seq;
    const first = !this.worker;
    const worker = (this.worker ??= new Worker(new URL("../bridge/law.worker.ts", import.meta.url), {
      type: "module",
    }));
    return new Promise<Report[]>((resolve, reject) => {
      const timeout = window.setTimeout(() => this.reset(), first ? 12500 : 4200);
      this.kill = () => {
        clearTimeout(timeout);
        reject(Error("法则执行没有完成，已安全暂停。"));
      };
      worker.onerror = (e) => {
        e.preventDefault();
        this.reset();
      };
      worker.onmessage = ({ data }) => {
        if (data.seq !== seq) return;
        clearTimeout(timeout);
        this.kill = undefined;
        resolve(data.reports);
      };
      worker.postMessage({ jobs: jobsNow, seq, compileOnly: !!compile });
    });
  }
  reset() {
    this.kill?.();
    this.kill = undefined;
    this.worker?.terminate();
    this.worker = undefined;
  }
}

// Normal authoring compiles syntax only. It never runs an extra simulation tick.
export async function compileLaws(w: World, laws: Law[], signal: AbortSignal) {
  if (!laws.length) return;
  signal.throwIfAborted();
  const runner = new Runner(),
    cancel = () => runner.reset();
  signal.addEventListener("abort", cancel, { once: true });
  try {
    const [bad] = await runner.exec(w, laws);
    if (bad) throw Error("「" + laws.find((a) => a.id === bad.id)?.title + "」" + lawError(bad.error));
  } finally {
    signal.removeEventListener("abort", cancel);
    runner.reset();
  }
}
