/// <reference types="vite/client"/>
import * as T from "three";
import { collection, loadDesigns } from "../src/collection";
import { Creation } from "../src/bridge/model";
import { program } from "../src/bridge/factory";
import { make, start } from "../src/engine/library";
import { validateSpecies } from "../src/engine/changes";

const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(320, 220);
const scene = new T.Scene();
const light = new T.DirectionalLight(0xfff1dc, 2.6);
light.position.set(4, 8, 6);
const rim = new T.DirectionalLight(0xd6eeff, 1.7);
rim.position.set(-4, 6, -5);
scene.add(light, rim, new T.HemisphereLight(0xfffaff, 0xffe9dc, 1.65));
const output = document.querySelector("output")!;
const designs = await loadDesigns(collection);
let passed = 0;
for (const [index, spec] of designs.entries()) {
  const item = collection[index];
  const actor = new Creation();
  try {
    const s = validateSpecies(spec, {});
    const e = make(start("Preview", "blank", 1), s, 0, 0);
    await actor.load(program(s, e), new AbortController().signal);
    actor.frame = { night: false, d: { ...e.data, walking: true, moving: true, travel: 1 } };
    actor.tick(item.slug === "peacock" ? 6 : 1.2);
    await actor.painted();
    if (actor.closed) throw Error("动画异常");
    scene.add(actor.root);
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 100);
    const bridge = ["mist", "arch", "curve", "ribbon"].includes(item.slug);
    camera.position.set(bridge ? 18 : 11, bridge ? 11 : 7, bridge ? 8 : 17);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    actor.root.updateMatrixWorld(true);
    const box = new T.Box3(),
      point = new T.Vector3();
    for (const node of actor.nodes) {
      if (!node.visible) continue;
      const pos = node.geometry.getAttribute("position");
      const m = camera.matrixWorldInverse.clone().multiply(node.matrixWorld);
      for (let i = 0; i < pos.count; i++)
        box.expandByPoint(point.fromBufferAttribute(pos, i).applyMatrix4(m));
    }
    const center = box.getCenter(new T.Vector3()),
      size = box.getSize(new T.Vector3());
    const h = Math.max(size.y, (size.x * 220) / 320) * 0.555,
      w = (h * 320) / 220;
    Object.assign(camera, {
      left: center.x - w,
      right: center.x + w,
      bottom: center.y - h,
      top: center.y + h,
    });
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    const a = document.createElement("a"),
      img = new Image();
    img.src = renderer.domElement.toDataURL("image/webp", 0.94);
    img.alt = item.title;
    a.href = img.src;
    a.download = item.slug + ".webp";
    a.append(img, item.title);
    document.querySelector("main")!.append(a);
    passed++;
  } catch (err) {
    document.body.insertAdjacentText("beforeend", item.slug + ": " + String(err));
  } finally {
    actor.dispose();
  }
  output.textContent = passed + " / " + designs.length;
}
renderer.dispose();
output.dataset.done = "yes";
