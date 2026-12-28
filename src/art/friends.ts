import * as T from "three";
import { type Entity, attr, hash, num } from "../engine/types";
import { type Figure, bake, glow, hoop, mat, mesh, oval, part, thread } from "./forms";
const cream = "#fff6e1",
  fur = "#ffad55",
  tea = "#683821",
  dark = "#381f28",
  leaf = "#96c745";
function ear(g: T.Group, side: number) {
  const base = part(g, [side * 0.325, 0.245, 0]);
  base.rotation.z = side * -0.43;
  function pad(c: string, scale: number, z: number) {
    const a = new T.Shape();
    a.moveTo(-0.167, 0);
    a.bezierCurveTo(-0.15, 0.14, -0.09, 0.4, 0, 0.405);
    a.bezierCurveTo(0.086, 0.4, 0.16, 0.175, 0.177, 0);
    a.quadraticCurveTo(0.04, -0.088, -0.167, 0);
    const geo = new T.ExtrudeGeometry(a, {
      depth: 0.085,
      bevelThickness: 0.043,
      bevelSize: 0.037,
      bevelSegments: 4,
      curveSegments: 8,
    }).center();
    const o = mesh(base, geo, c, [0, 0.123, z], [scale, scale, scale]);
    o.rotation.x = -0.18;
  }
  pad(fur, 1, 0);
  pad("#ffbb9b", 0.68, 0.051);
  return base;
}
function eyes(g: T.Group, spread: number, y: number, z: number, r: number, angle: number) {
  const pairs: T.Group[] = [];
  for (const s of [-1, 1]) {
    const eye = part(g, [s * spread, y, z]);
    eye.rotation.y = s * angle;
    oval(eye, dark, [0, 0, 0], [r, r * 1.17, 0.036], [0, 0, 0], 16);
    oval(eye, "#a4602d", [0, -r * 0.16, 0.01], [r * 0.87, r * 0.9, 0.032]);
    oval(eye, "#301f20", [0, r * 0.18, 0.022], [r * 0.78, r * 0.86, 0.027]);
    oval(eye, "#fffef8", [-r * 0.35, r * 0.53, 0.044], [r * 0.35, r * 0.37, 0.011]);
    oval(eye, "#fff8e7", [r * 0.4, -r * 0.37, 0.042], [r * 0.17, r * 0.18, 0.011]);
    pairs.push(eye);
  }
  return pairs;
}
function headFur(parent: T.Group) {
  const ball = new T.SphereGeometry(1, 72, 48);
  const v = ball.attributes.position,
    colors = [];
  const ginger = new T.Color(fur),
    milk = new T.Color(cream);
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i);
    const u = Math.abs(x) + Math.sin(x * 9 + y * 2) * 0.022;
    const patch = Math.max(
      Math.min(y * 1.12 + u * 0.35 - 0.45, u + 0.51 * y - 0.64),
      (0.12 - z) * 1.33 + y * 0.54,
    );
    const col = milk.clone().lerp(ginger, T.MathUtils.smoothstep(patch, -0.03, 0.038));
    colors.push(col.r, col.g, col.b);
    v.setX(i, x * (1 - 0.12 * y));
  }
  ball.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return mesh(
    parent,
    ball,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.89 }),
    [0, 0, 0],
    [0.57, 0.445, 0.45],
  );
}
export function companion(): Figure {
  const root = new T.Group(),
    kit = part(root),
    head = part(kit, [0, 0.916, 0]);
  const body = part(kit),
    tail = part(kit, [0.16, 0.23, -0.13]);
  thread(
    tail,
    fur,
    [
      [0, 0, 0],
      [0.25, -0.05, -0.14],
      [0.46, 0.03, -0.16],
      [0.48, 0.26, -0.18],
      [0.4, 0.34, -0.2],
    ],
    0.085,
    20,
  );
  oval(tail, cream, [0.39, 0.36, -0.2], [0.096, 0.127, 0.09], [0, 0, 0.74]);
  oval(body, fur, [0, 0.398, 0], [0.362, 0.363, 0.305]);
  oval(body, cream, [0, 0.384, 0.094], [0.338, 0.35, 0.274]);
  const arms: T.Group[] = [],
    legs: T.Group[] = [],
    ears: T.Group[] = [];
  headFur(head);
  for (const d of [-1, 1]) {
    ears.push(ear(head, d));
    const arm = part(kit, [d * 0.252, 0.538, 0.07]);
    oval(arm, cream, [d * 0.053, -0.126, 0.036], [0.109, 0.195, 0.108], [0.05, 0, d * 0.28]);
    arms.push(arm);
    // Keep the stance paw independent of torso sway and breathing.
    const leg = part(root, [d * 0.193, 0.21, 0.03]);
    legs.push(leg);
    oval(leg, cream, [0, -0.082, 0.084], [0.146, 0.128, 0.177]);
    for (let j = 0; j < 2; j++)
      oval(leg, "#ffe4be", [(j - 0.5) * 0.072, -0.105, 0.249], [0.012, 0.035, 0.008]);
    oval(head, "#ffc1a4", [d * 0.354, -0.104, 0.35], [0.087, 0.038, 0.022], [0, d * 0.64, 0]);
    oval(head, cream, [d * 0.056, -0.074, 0.434], [0.087, 0.065, 0.036]);
    thread(
      head,
      tea,
      [
        [0, -0.071, 0.473],
        [d * 0.036, -0.112, 0.47],
        [d * 0.085, -0.08, 0.462],
      ],
      0.009,
      8,
    );
    for (let j = 0; j < 2; j++)
      thread(
        head,
        "#a76d43",
        [
          [d * 0.387, -0.1 - j * 0.054, 0.322],
          [d * 0.507, -0.082 - j * 0.06, 0.314],
          [d * 0.64, -0.065 - j * 0.079, 0.29],
        ],
        0.0075,
        6,
      );
  }
  const pair = eyes(head, 0.205, 0.006, 0.42, 0.085, 0.29);
  oval(head, "#8c462e", [0, -0.052, 0.479], [0.044, 0.028, 0.022]);
  // The green scarf and two folded tips are modeled in 3D.
  const scarf = mat(leaf, true);
  const band = hoop(kit, scarf, [0, 0.589, 0.008], 0.3, 0.073, [Math.PI / 2, 0, 0]);
  band.scale.y = 0.94;
  const knot = part(kit, [0.222, 0.525, 0.249]);
  knot.rotation.y = 0.38;
  oval(knot, "#89b833", [0, 0, 0], [0.088, 0.072, 0.064]);
  oval(knot, scarf, [0.096, -0.071, 0.012], [0.071, 0.146, 0.033], [0.15, 0, 0.78]);
  oval(knot, scarf, [0.006, -0.124, 0.022], [0.059, 0.125, 0.024], [-0.18, 0, -0.19]);
  oval(kit, "#ffbd2d", [0, 0.521, 0.342], [0.071, 0.072, 0.057]);
  oval(kit, tea, [0, 0.502, 0.397], [0.013, 0.022, 0.012]);
  bake(body);
  return {
    root,
    step(t, e, _darkness, moving, wind, travel, slope) {
      // Cycle and support are distance-driven even when simulation speed changes.
      const stride = 0.48,
        phase = (travel / stride) % 1;
      const idle = Math.sin(t * 2.5),
        steps = Math.cos(2 * Math.PI * phase) * moving,
        sleep = e.action === "sleep" || attr(e, "action") === "sleep";
      const wave = e.action === "wave" || attr(e, "action") === "wave";
      kit.position.y =
        0.011 * idle + Math.sin(2 * Math.PI * phase) ** 2 * moving * 0.036 - (sleep ? 0.048 : 0);
      kit.rotation.z = steps * 0.06;
      kit.scale.y = (sleep ? 0.74 : 1) + idle * 0.011;
      head.rotation.x = -0.21 + Math.sin(t * 2) * 0.031 + (sleep ? 0.43 : 0);
      head.rotation.y = Math.sin(t * 0.89) * 0.24 * (1 - moving);
      head.rotation.z = 0.052 * Math.sin(t * 1.64) + Math.sin(t * 0.7) * 0.056;
      const op = sleep ? 0.085 : 1 - 0.96 * Math.pow(Math.abs(Math.cos(t * 0.85 + 0.7)), 185);
      for (let i = 0; i < 2; i++) {
        pair[i].scale.y = op;
        const cycle = (phase + i * 0.5) % 1,
          stance = 0.54;
        const swing = Math.max(0, (cycle - stance) / (1 - stance));
        const lift = Math.sin(swing * Math.PI) ** 2 * moving;
        const reach = cycle < stance ? 0.5 - cycle / stance : swing * swing * (3 - 2 * swing) - 0.5;
        const z = 0.1 + stride * stance * reach * Math.min(1, moving * 1.14);
        const pitch = -Math.atan(slope) + 0.17 * lift * Math.sin(swing * 2 * Math.PI);
        const y = 0.128 * Math.hypot(1, slope) + z * slope + 0.118 * lift;
        legs[i].rotation.x = pitch;
        legs[i].position.z = z - 0.084 * Math.cos(pitch) + 0.082 * Math.sin(pitch);
        legs[i].position.y = y + 0.082 * Math.cos(pitch) + 0.084 * Math.sin(pitch);
        arms[i].rotation.x = steps * (i ? -1 : 1) * 0.7;
        arms[i].rotation.z = i && wave ? 2.26 + Math.cos(t * 12) * 0.39 : idle * 0.058;
        ears[i].rotation.x = 0.065 * Math.sin(3 * t + i * 1.8);
      }
      tail.rotation.z = 0.24 * Math.sin(t * 2.72);
      tail.rotation.y = 0.28 * Math.sin(t * 3.23);
      knot.rotation.z = 0.18 * Math.cos(t * 4) * wind;
    },
  };
}
export function pet(e: Entity): Figure {
  const root = new T.Group(),
    b = part(root),
    head = part(b, [0, 0.43, 0]),
    ears: T.Group[] = [];
  const color = mat(String(e.data.color), true);
  const p = hash(e.id) % 10;
  oval(b, color, [0, 0.262, -0.072], [0.283, 0.26, 0.31]);
  oval(head, color, [0, 0, 0], [0.37, 0.307, 0.31]);
  for (const s of [-1, 1]) {
    const ear = part(head, [0.145 * s, 0.184, 0]);
    oval(ear, color, [0, 0.209, 0], [0.113, 0.241, 0.093]);
    oval(ear, "#ffb1a9", [0, 0.226, 0.042], [0.076, 0.177, 0.06]);
    ears.push(ear);
    oval(b, cream, [s * 0.141, 0.081, 0.112], [0.11, 0.079, 0.152]);
    oval(head, "#ffb292", [s * 0.218, -0.066, 0.242], [0.058, 0.033, 0.023], [0, s * 0.46, 0]);
    thread(
      head,
      tea,
      [
        [0, -0.05, 0.316],
        [s * 0.029, -0.078, 0.316],
        [s * 0.054, -0.057, 0.311],
      ],
      0.008,
    );
  }
  oval(b, cream, [0, 0.251, -0.361], [0.12, 0.129, 0.128]);
  oval(head, "#8c5844", [0, -0.032, 0.322], [0.029, 0.018, 0.019]);
  const pair = eyes(head, 0.133, 0.006, 0.29, 0.052, 0.32);
  return {
    root,
    step(t, e, _darkness, walk) {
      const hop = Math.abs(Math.sin(t * 6 + p)),
        sleep = e.action === "sleep" || attr(e, "action") === "sleep";
      b.position.y = walk * hop * 0.186;
      b.scale.y = sleep ? 0.68 : 1 + Math.sin(t * 3.2 + p) * 0.027 - walk * (1 - hop) * 0.16;
      head.rotation.x = sleep ? 0.22 : -0.18 + 0.1 * Math.cos(t * 2.3 + p);
      for (let j = 0; j < 2; j++) {
        ears[j].rotation.z =
          (j ? 1 : -1) *
          (-0.23 - 0.11 * Math.sin(t * 4 + p + j) - 0.23 * hop * walk - (sleep ? 0.96 : 0));
        pair[j].scale.y = sleep ? 0.07 : 1 - 0.94 * Math.pow(Math.abs(Math.cos(t * 0.83 + p)), 180);
      }
    },
  };
}
export function wing(e: Entity): Figure {
  const root = new T.Group(),
    body = part(root),
    wings: T.Group[] = [];
  const primary = mat("#ffb948", true, 0.19),
    p = hash(e.id) % 7;
  oval(body, primary, [0, 0, 0], [0.128, 0.135, 0.166]);
  const halo = glow(body, [0, 0, -0.02], "#ffc448", 0.99);
  for (const s of [-1, 1]) {
    const a = part(body, [s * 0.08, 0.026, -0.014]);
    wings.push(a);
    oval(a, "#ffeabe", [s * 0.14, 0.064, -0.04], [0.191, 0.105, 0.034], [0, 0, 0.57 * s]);
    oval(a, "#fff9e1", [s * 0.127, -0.061, -0.064], [0.11, 0.072, 0.029], [0, 0, -0.53 * s]);
    oval(body, dark, [s * 0.047, 0.017, 0.153], [0.018, 0.029, 0.018]);
    thread(
      body,
      tea,
      [
        [s * 0.045, 0.11, 0.04],
        [s * 0.07, 0.16, 0.03],
        [s * 0.11, 0.17, 0.01],
      ],
      0.009,
      6,
    );
    oval(body, primary, [s * 0.11, 0.17, 0.01], [0.026, 0.026, 0.026]);
  }
  return {
    root,
    step(t, e, night, _walk) {
      body.rotation.x = -0.25 + 0.22 * Math.sin(t * 4 + p);
      body.position.y = e.action === "sleep" ? -Math.min(0.9, num(e, "y")) : 0.086 * Math.sin(t * 4 + p);
      wings.forEach((a, i) => (a.rotation.y = (i ? 1 : -1) * (0.56 + 0.77 * Math.cos(t * 18 + p))));
      halo.material.opacity = (0.16 + night * 0.48) * (1 + 0.3 * Math.sin(t * 4));
    },
  };
}
