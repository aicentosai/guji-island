import * as T from "three";
import { type Entity, attr, dice, hash, num } from "../engine/types";
import {
  type Figure,
  TAU,
  bake,
  blade,
  block,
  cyl,
  glow,
  hoop,
  join,
  lathe,
  mat,
  oval,
  part,
  petal,
  stone,
  thread,
} from "./forms";
export function cottage(e: Entity): Figure {
  const root = new T.Group(),
    shell = part(root),
    roof = part(root, [0, 1.19, 0]);
  const bone = "#fff0cc",
    timber = "#90512e",
    dark = "#5c3928",
    butter = "#ffca58",
    duck = "#159685";
  const tile = mat(String(e.data.color), true),
    light = mat("#ffd881", false, 0.22);
  cyl(shell, "#866450", [0, 0.102, 0], 0.94, 0.97, 0.2);
  cyl(shell, bone, [0, 0.701, 0], 0.866, 0.896, 1.15);
  cyl(shell, "#d99652", [0, 0.193, 0], 0.912, 0.931, 0.108);
  cyl(shell, timber, [0, 1.19, 0], 0.952, 0.901, 0.16);
  // Round plank door, lintel, steps and tiny brass fixtures.
  const front = part(shell, [0, 0, 0.843]);
  oval(front, dark, [0, 0.672, 0], [0.37, 0.379, 0.108]);
  block(front, dark, [0, 0.438, 0], [0.73, 0.56, 0.205]);
  for (let j = -3; j <= 3; j++) {
    const h = 0.465 + Math.sqrt(0.322 ** 2 - (j * 0.088) ** 2);
    block(
      front,
      j % 2 === 0 ? duck : "#258675",
      [j * 0.088, 0.198 + h * 0.5, 0.08],
      [0.088, h, 0.082],
      [0, 0, 0],
      0.19,
    );
  }
  hoop(front, "#e69a45", [0, 0.735, 0.145], 0.11, 0.024);
  cyl(front, "#294854", [0, 0.735, 0.141], 0.102, 0.102, 0.021, [Math.PI * 0.5, 0, 0]);
  oval(front, butter, [0.183, 0.495, 0.175], [0.044, 0.044, 0.046]);
  for (let j = 0; j < 2; j++)
    block(
      front,
      j === 0 ? "#dad8ad" : "#efddbe",
      [0, 0.048 + j * 0.096, 0.278 - 0.11 * j],
      [0.94 - 0.14 * j, 0.113, 0.4],
      [0, 0, 0],
      0.14,
    );
  for (const s of [-1, 1]) {
    const wall = part(shell);
    wall.rotation.y = 0.97 * s;
    const window = part(wall, [0, 0.742, 0.879]);
    const glass = part(root, [Math.sin(0.97 * s) * 0.91, 0.742, Math.cos(0.97 * s) * 0.91]);
    glass.rotation.y = 0.97 * s;
    hoop(window, timber, [0, 0, 0.006], 0.236, 0.039);
    cyl(glass, light, [0, 0, -0.029], 0.211, 0.211, 0.028, [Math.PI * 0.5, 0, 0]);
    for (const r of [0, Math.PI / 2])
      block(window, bone, [0, 0, 0.049], [0.033, 0.435, 0.028], [0, 0, r]);
    block(window, "#be6a40", [0, -0.34, 0.048], [0.619, 0.18, 0.208]);
    for (let i = 0; i < 6; i++) {
      const x = -0.245 + i * 0.095;
      oval(window, "#66ac43", [x, -0.231, 0.089], [0.083, 0.081, 0.069]);
      if (i % 2 === 0) petal(window, i === 2 ? "#fff1bf" : "#ef7779", [x, -0.218, 0.146], 0.068);
    }
    const halo = glow(glass, [0, 0, 0.09], "#ffbe49", 0.98, 0);
    halo.name = "halo";
  }
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.44) * TAU) / 18;
    if (Math.cos(a) < -0.12) {
      block(
        shell,
        "#a87149",
        [0.869 * Math.sin(a), 0.688, 0.869 * Math.cos(a)],
        [0.06, 1.03, 0.042],
        [0, a, 0],
      );
    }
  }
  lathe(
    roof,
    tile,
    [0, 0, 0],
    [
      [0, -0.06],
      [1.03, -0.06],
      [1.147, -0.01],
      [1.188, 0.071],
      [1.125, 0.205],
      [1.01, 0.384],
      [0.75, 0.745],
      [0.44, 0.995],
      [0.26, 1.16],
      [0.18, 1.24],
      [0, 1.25],
    ],
    44,
  );
  hoop(shell, dark, [0, 1.199, 0], 1.133, 0.046, [Math.PI / 2, 0, 0], 52);
  // A fluted roof made of arcing clay tiles.
  const flutes = part(shell);
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16,
      dir = part(flutes);
    dir.rotation.y = a;
    thread(
      dir,
      "#bf543a",
      [
        [0, 1.25, 1.175],
        [0, 1.47, 1.084],
        [0, 1.93, 0.74],
        [0, 2.2, 0.424],
        [0, 2.393, 0.204],
      ],
      0.017,
      15,
    );
    oval(dir, "#ffcf76", [0, 1.204, 1.109], [0.049, 0.053, 0.052]);
  }
  // Dormer.
  const dorm = part(shell, [0, 1.67, 0.85]);
  oval(dorm, bone, [0, 0, 0], [0.291, 0.296, 0.21]);
  hoop(dorm, timber, [0, 0.002, 0.162], 0.172, 0.036);
  cyl(root, light, [0, 1.67, 1.012], 0.164, 0.16, 0.025, [Math.PI / 2, 0, 0]);
  for (const r of [0, Math.PI / 2]) block(dorm, bone, [0, 0, 0.197], [0.029, 0.33, 0.032], [0, 0, r]);
  thread(
    dorm,
    "#3c877a",
    [
      [-0.35, -0.028, 0.12],
      [-0.29, 0.172, 0.111],
      [0, 0.346, 0.03],
      [0.29, 0.172, 0.111],
      [0.35, -0.028, 0.12],
    ],
    0.063,
    20,
  );
  cyl(shell, timber, [0.57, 2.104, -0.217], 0.148, 0.17, 0.78);
  cyl(shell, "#ffe1a2", [0.57, 2.467, -0.217], 0.189, 0.184, 0.108);
  cyl(shell, dark, [0.57, 2.53, -0.217], 0.133, 0.133, 0.025);
  cyl(shell, "#6d9844", [0, 2.454, 0], 0.058, 0.117, 0.34);
  blade(shell, "#98ce49", [0, 2.47, 0], 0.53, 0, 1.1);
  blade(shell, "#6db442", [0, 2.44, 0], 0.56, 3.22, 0.77);
  const flag = part(root, [0, 2.63, 0]);
  oval(flag, butter, [0, 0, 0], [0.076, 0.076, 0.076]);
  // Garden fence and stepping stones belong to the dwelling and move with it.
  for (let i = 0; i < 5; i++) {
    const a = 3.23 + i * 0.34;
    const x = Math.cos(a) * 1.44,
      z = Math.sin(a) * 1.53;
    block(shell, bone, [x, 0.269, z], [0.124, 0.516, 0.118], [0, -a, 0]);
    cyl(shell, butter, [x, 0.55, z], 0.022, 0.103, 0.1, [0, 0.78, 0], 4);
    if (i !== 4)
      for (const h of [0.18, 0.38])
        join(
          shell,
          "#dbb076",
          [x, h, z],
          [Math.cos(a + 0.34) * 1.44, h, Math.sin(a + 0.34) * 1.53],
          0.048,
        );
  }
  for (let i = 0; i < 4; i++)
    oval(
      shell,
      i % 2 === 0 ? "#f4d9a1" : "#ffe4aa",
      [Math.sin(i * 2) * 0.09, 0.009, 1.437 + i * 0.27],
      [0.24 - 0.018 * i, 0.034, 0.108],
      [0.04, i * 0.07, 0],
      10,
    );
  bake(shell);
  const steam: T.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const m = new T.MeshBasicMaterial({
      color: "#fff9e7",
      transparent: true,
      depthWrite: false,
    });
    const bubble = oval(root, m, [0.57, 2.52, -0.217], [0.12, 0.12, 0.12]);
    bubble.castShadow = false;
    steam.push(bubble);
  }
  return {
    root,
    step(t, e, night, _, wind) {
      const dim = attr(e, "lit") === false ? 0 : night;
      light.emissiveIntensity = 0.11 + dim * 1.9;
      root.children.forEach((g) => {
        const h = g.getObjectByName("halo") as T.Sprite | undefined;
        if (h) h.material.opacity = dim * 0.55;
      });
      steam.forEach((o, i) => {
        const u = (t * 0.32 + i * 0.25) % 1;
        o.position.set(
          0.57 + (0.102 + 0.55 * wind) * u + 0.055 * Math.sin(t * 2 + u * 4),
          2.5 + u * 0.98,
          -0.22 - 0.2 * u,
        );
        o.scale.setScalar(0.071 + u * 0.144);
        (o.material as T.Material).opacity = Math.sin(u * 3.14159) * 0.56;
      });
    },
  };
}
export function tree(e: Entity): Figure {
  const root = new T.Group(),
    trunk = part(root),
    crown = part(root, [0, 1.11, 0]);
  const rng = dice(hash(e.name)),
    wood = "#975334";
  cyl(trunk, "#824528", [0, 0.162, 0], 0.15, 0.255, 0.32);
  join(trunk, wood, [0, 0.096, 0], [0.06, 1.57, 0], 0.164, 0.085);
  for (const s of [-1, 1]) {
    join(trunk, wood, [0, 0.757, 0], [s * 0.545, 1.476, 0.08], 0.111, 0.058);
    join(trunk, wood, [0, 0.711, 0], [s * 0.18, 1.453, -0.469], 0.127, 0.06);
    join(trunk, wood, [0, 0.241, 0], [s * 0.329, 0.028, 0.19], 0.116, 0.042);
  }
  for (let i = 0; i < 6; i++)
    blade(trunk, i % 2 ? "#6aaa4b" : "#8cce57", [0, 0.081, 0], 0.45 + 0.17 * rng(), i * 1.02, 0.85);
  bake(trunk);
  const paint = mat(String(e.data.color), true);

  const alt = mat("#ffe564", true);
  alt.userData.delta = 0.062;
  const deep = mat("#5dab39", true);
  deep.userData.delta = -0.075;
  oval(crown, paint, [0.067, 0.912, 0], [0.739, 0.72, 0.724], [0, 0, 0.16], 22);
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    const r = 0.434 + rng() * 0.187;
    oval(
      crown,
      i % 3 === 0 ? alt : i % 3 === 1 ? deep : paint,
      [0.53 * Math.sin(a), 0.533 + rng() * 0.22, 0.467 * Math.cos(a)],
      [r, r * 0.99, r],
      [0.16, a, 0.42],
      16,
    );
  }
  oval(crown, alt, [-0.199, 1.29, -0.066], [0.428, 0.427, 0.419]);
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10;
    const x = 0.75 * Math.sin(a),
      y = 0.59 + rng() * 0.371,
      z = 0.809 * Math.cos(a);
    blade(crown, i % 3 ? "#c4e45b" : "#fff087", [x, y, z], 0.283, a, a < 4 ? 0.74 : -0.74);
  }
  const fruit: T.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const a = i * 2.399 + 0.06,
      spot = part(crown, [Math.sin(a) * 0.914, 0.411 + rng() * 0.53, Math.cos(a) * 0.951]);
    oval(spot, "#e55339", [0, 0, 0], [0.147, 0.147, 0.142]);
    oval(spot, "#ffb359", [-0.038, 0.056, 0.116], [0.037, 0.026, 0.027]);
    blade(spot, "#487a31", [0, 0.117, 0], 0.153, 0.3, 1.145);
    bake(spot);
    fruit.push(spot);
  }
  return {
    root,
    step(t, e, _night, _m, wind) {
      crown.rotation.z = 0.023 * Math.sin(1.95 * t + hash(e.id)) * Math.min(3, wind + 0.25);
      for (let i = 0; i < fruit.length; i++) fruit[i].visible = i < num(e, "fruit");
    },
  };
}
export function flowers(e: Entity, mushroom = false): Figure {
  const root = new T.Group(),
    b = part(root),
    center = part(b),
    petals = mat(String(e.data.color), true);
  const different = hash(e.id) % 6;
  const buds: T.Group[] = [];
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.206,
      h = j === 1 ? 0.571 : j ? 0.309 : 0.384;
    const f = part(b, [x, 0, j === 1 ? -0.049 : 0.039]);
    buds.push(f);
    if (mushroom) {
      cyl(f, "#ffebcd", [0, h * 0.313, 0], h * 0.171, h * 0.299, h * 0.72);
      const dome = part(f, [0, h * 0.67, 0]);
      dome.scale.setScalar(h);
      lathe(
        dome,
        petals,
        [0, 0, 0],
        [
          [0, 0],
          [0.4, 0],
          [0.568, 0.04],
          [0.572, 0.17],
          [0.404, 0.422],
          [0.196, 0.543],
          [0, 0.56],
        ],
        16,
      );
      for (let i = 0; i < 5; i++)
        oval(
          dome,
          "#fff3ce",
          [0.404 * Math.sin(i * 1.255), 0.38, 0.409 * Math.cos(i * 1.255)],
          [0.094, 0.07, 0.097],
          [0, i * 1.255, 0],
          8,
        );
      oval(dome, "#fff0cb", [0, 0.547, 0], [0.133, 0.026, 0.127]);
    } else {
      join(f, "#4a983f", [0, 0, 0], [x * 0.24, h, 0], 0.022, 0.016);
      petal(f, petals, [x * 0.24, h, 0], h * 0.391, [-0.62, x * 0.65, j * 0.711]);
    }
    for (let i = 0; i < 3; i++)
      blade(
        center,
        i === 0 ? "#40a363" : "#75c944",
        [x, 0.009, 0],
        h * 0.74,
        (i * TAU) / 3,
        j * 0.19 + 0.83,
      );
  }
  bake(center);
  const food = oval(b, "#ff913a", [0.132, 0.236, 0.142], [0.096, 0.104, 0.095]);
  return {
    root,
    step(t, e, _n, _m, wind) {
      food.visible = num(e, "fruit") > 0;
      b.rotation.z = Math.sin(t * 2.71 + different) * wind * 0.105;
      buds[1].rotation.y = 0.153 * Math.sin(t * 0.7 + different);
    },
  };
}
export function pond(): Figure {
  const root = new T.Group(),
    rim = part(root),
    r = dice(66);
  oval(root, "#86be52", [0, -0.028, 0], [1.194, 0.062, 0.911], [0, 0, 0], 32);
  oval(root, "#ffe3a4", [0, 0.014, 0], [1.135, 0.058, 0.825], [0, 0, 0], 32);
  oval(root, "#49bfbc", [0, 0.034, 0], [1.044, 0.051, 0.763], [0, 0, 0], 32);
  oval(root, "#24a2b0", [0, 0.057, 0], [0.872, 0.037, 0.662], [0, 0, 0], 32);
  const rings: T.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const h = hoop(
      root,
      new T.MeshBasicMaterial({ color: "#c7ffef", transparent: true }),
      [0.198, 0.11, 0.12],
      0.39,
      0.009,
      [Math.PI / 2, 0, 0],
    );
    h.castShadow = false;
    rings.push(h);
  }
  for (let i = 0; i < 15; i++) {
    const a = (i * TAU) / 15 + 0.57;
    if (i % 4 === 0) continue;
    const x = 1.08 * Math.cos(a),
      z = 0.762 * Math.sin(a),
      h = 0.124 * (0.8 + r());
    stone(
      rim,
      ["#b3aea3", "#eee2c7", "#91a89e"][i % 3],
      [x, 0.05, z],
      [h * 1.3, h * 0.78, h],
      [0.02, a, 0],
    );
    if (i > 3 && i % 3 === 0) {
      for (const s of [-1, 1]) {
        join(rim, "#679447", [x, 0.014, z], [x + 0.069 * s, 0.499, z], 0.014);
        oval(rim, "#bd8340", [x + 0.065 * s, 0.51, z], [0.047, 0.121, 0.047], [0, 0, -s * 0.055]);
        blade(rim, "#84ae38", [x, 0, z], 0.526, s, 0.417);
      }
    }
  }
  for (const [x, z] of [
    [-0.57, -0.079],
    [-0.427, 0.27],
    [0.52, -0.316],
  ]) {
    oval(rim, "#70ce59", [x, 0.128, z], [0.196, 0.014, 0.159]);
    if (z < 0) petal(rim, "#ff95aa", [x, 0.173, z], 0.106, [-1.18, 0, 0]);
  }
  bake(rim);
  return {
    root,
    step(t) {
      rings.forEach((a, i) => {
        const h = (t * 0.43 + i / 3) % 1;
        a.scale.setScalar(0.1 + h);
        (a.material as T.Material).opacity = 0.69 * (1 - h);
      });
    },
  };
}
export function gem(): Figure {
  const root = new T.Group(),
    color = mat("#7dcafe", true, 0.48),
    halo = glow(root, [0, 0.65, 0], "#91fbff", 1.54);
  for (const i of [-1, 1, 0]) {
    const rod = part(root, [i * 0.211, 0, Math.abs(i) * 0.13]);
    rod.rotation.z = -i * 0.27;
    if (i) rod.scale.setScalar(0.62);
    cyl(rod, color, [0, 0.41, 0], 0.194, 0.166, 0.83, [0, 0, 0], 5);
    cyl(rod, color, [0, 0.96, 0], 0.001, 0.194, 0.27, [0, 0, 0], 5);
  }
  return {
    root,
    step(t, _e, n) {
      halo.material.opacity = 0.21 + n * 0.315 + 0.109 * Math.cos(4 * t);
    },
  };
}
export function cloud(): Figure {
  const root = new T.Group(),
    color = mat("#fffaff", true);
  for (let i = -2; i <= 2; i++) {
    const h = 0.48 - 0.123 * Math.abs(i);
    oval(root, color, [i * 0.35, 0.36 + h * 0.32, (i % 2) * 0.104], [h * 1.35, h, h]);
  }
  return { root };
}
