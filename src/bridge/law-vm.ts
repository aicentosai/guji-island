import type { QuickJSWASMModule } from "quickjs-emscripten-core";
import type { Report } from "../engine/types";
import kernel from "./law-kernel.js?raw";
type Installed = {
  close: () => void;
  code: string;
  run: (s: string) => string;
};
export function lawVM(backend: QuickJSWASMModule) {
  const guests = new Map<string, Installed>();
  function install(id: string, code: string) {
    const old = guests.get(id);
    if (old && old.code === code) return old;
    if (old) {
      old.close();
      guests.delete(id);
    }
    const vm = backend.newContext();
    vm.runtime.setMemoryLimit(6 * 1024 * 1024);
    vm.runtime.setMaxStackSize(330000);
    let deadline = performance.now() + 500;
    vm.runtime.setInterruptHandler(() => performance.now() > deadline);
    const compiled = vm.evalCode(kernel + "; makeLaw(" + JSON.stringify(code) + ")", "laws.js", {
      type: "global",
    });
    if (compiled.error) {
      const message = vm.dump(compiled.error)?.message || "invalid rule";
      compiled.error.dispose();
      vm.dispose();
      throw Error(message);
    }
    // Call the compiled guest with plain JSON data; do not parse a source file on every tick.
    const fn = compiled.value;
    function run(s: string) {
      deadline = performance.now() + 65;
      const input = vm.newString(s);
      try {
        const r = vm.callFunction(fn, vm.undefined, input);
        if (r.error) {
          let message = "invalid rule";
          try {
            message = vm.dump(r.error)?.message || message;
          } finally {
            r.error.dispose();
          }
          throw Error(message);
        }
        try {
          return vm.getString(r.value);
        } finally {
          r.value.dispose();
        }
      } finally {
        input.dispose();
      }
    }
    const next = {
      close() {
        fn.dispose();
        vm.dispose();
      },
      code,
      run,
    };
    guests.set(id, next);
    return next;
  }
  function run(jobs: { id: string; code: string; state?: unknown }[], compileOnly = false): Report[] {
    const reports = [];
    for (const [id, item] of guests)
      if (!jobs.some((j: { id: string }) => j.id === id)) {
        item.close();
        guests.delete(id);
      }
    for (const { id, code, state } of jobs) {
      try {
        const h = install(id, code);
        if (compileOnly) continue;
        const response = h.run(JSON.stringify(state));
        if (response.length > 90000) throw Error("rule output too large");
        const output = JSON.parse(response);
        if (
          !output.memory ||
          typeof output.memory !== "object" ||
          Array.isArray(output.memory) ||
          JSON.stringify(output.memory).length > 13000 ||
          !Array.isArray(output.effects) ||
          output.effects.length > 192
        )
          throw Error("invalid rule output");
        reports.push({ id, effects: output.effects, memory: output.memory });
      } catch (error) {
        reports.push({
          id,
          error: String(error).slice(0, 180),
          effects: [],
          memory: {},
        });
        guests.get(id)?.close();
        guests.delete(id);
      }
    }
    return reports;
  }
  return {
    run,
    close() {
      for (const h of guests.values()) h.close();
      guests.clear();
    },
  };
}
