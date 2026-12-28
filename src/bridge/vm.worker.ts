import { boot } from "./quick";
import { openScene } from "./art-vm";
let actor: ReturnType<typeof openScene>;
self.onmessage = async ({ data }) => {
  try {
    if (data.source) actor = openScene(await boot, data.source);
    const out = data.source ? actor.render({ t: 0, dt: 0 }, true) : actor.render(data);
    postMessage(out, { transfer: out.arrays });
  } catch (e) {
    postMessage({ error: e instanceof Error ? e.message : "Scene error" });
  }
};
