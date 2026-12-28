import { boot } from "./quick";
import { lawVM } from "./law-vm";
const ready = boot.then(lawVM);
self.onmessage = async ({ data }) => {
  const { jobs, seq, compileOnly } = data;
  const vm = await ready;
  postMessage({ seq, reports: vm.run(jobs, compileOnly) });
};
