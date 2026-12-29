const T = THREE;
const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.72 });
const bark = mat("#96623e"),
  wood = mat("#b58051"),
  stem = mat("#77913c"),
  gold = mat(p.fruitColor);
const greens = [mat(p.color), mat("#619f49"), mat("#a1d66b"), mat("#4f914c")];
function mesh(g, m, parent = root) {
  const a = new T.Mesh(g, m);
  parent.add(a);
  return a;
}
function branch(a, b, r, s, m = bark, parent = root) {
  const v = new T.Vector3(...a),
    w = new T.Vector3(...b),
    q = mesh(new T.CylinderGeometry(s, r, v.distanceTo(w), 12), m, parent);
  q.position.copy(v).lerp(w, 0.5);
  q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), w.sub(v).normalize());
  return q;
}
function oval(x, y, z, a, b, c, m, parent = root) {
  const o = mesh(new T.SphereGeometry(1, 16, 12), m, parent);
  o.position.set(x, y, z);
  o.scale.set(a, b, c);
  return o;
}
branch([0, 0, 0], [-0.055, 0.72, 0], 0.19, 0.135);
branch([-0.055, 0.68, 0], [0.08, 1.35, -0.02], 0.14, 0.095, wood);
branch([0.08, 1.32, -0.02], [0, 2.15, 0], 0.1, 0.045);
for (let i = 0; i < 5; i++) {
  let a = i * 1.257;
  branch([0, 0.24, 0], [Math.cos(a) * 0.33, 0.035, Math.sin(a) * 0.33], 0.1, 0.035);
}
const leafGeo = new T.ParametricGeometry(
  (u, v, out) => {
    const w = v * 2 - 1,
      s = Math.sin(Math.PI * u);
    out.set(
      0.134 * w * Math.pow(Math.max(0, s), 0.78),
      0.105 * s - 0.235 * u * u - 0.038 * w * w * s,
      0.62 * u,
    );
  },
  16,
  8,
);
for (const m of greens) m.side = T.DoubleSide;
const crowns = [
  [-0.48, 1.86, 0.13],
  [0.5, 1.94, 0.08],
  [-0.12, 2.04, -0.43],
  [0.06, 2.25, 0.28],
  [0, 2.48, -0.05],
  [-0.36, 2.21, -0.24],
  [0.39, 2.25, -0.25],
];
const sprays = [];
crowns.forEach((c, i) => {
  branch([0.04, 1.16 + i * 0.075, 0], c, 0.075, 0.027, i % 2 ? wood : bark);
  const g = new T.Group();
  root.add(g);
  g.position.set(...c);
  sprays.push(g);
  for (let j = 0; j < 9; j++) {
    const l = mesh(leafGeo, greens[(i + j * 3) % 4], g);
    l.rotation.order = "YXZ";
    l.rotation.y = j * 2.399 + i;
    l.rotation.x = -0.38 + (j % 4) * 0.21;
    l.rotation.z = 0.12 * Math.sin(j * 4 + i);
    let s = 0.72 + 0.23 * Math.sin(2.1 * j + i) ** 2;
    l.scale.set(s, s, s);
  }
});
const fruitGeo = new T.ParametricGeometry(
  (u, v, out) => {
    const a = 2 * Math.PI * u,
      h = Math.PI * v,
      k = Math.sin(h),
      y = Math.cos(h);
    const radius = 0.163 * k * (1 + 0.21 * y);
    out.set(
      radius * Math.cos(a) + 0.073 * (1 - y) * 0.5 - 0.062 * k * k,
      0.265 * y,
      radius * 0.84 * Math.sin(a),
    );
  },
  28,
  24,
);
gold.side = T.DoubleSide;
const fruits = [];
const sites = [
  [-0.42, 1.83, 0.55],
  [0.49, 1.89, 0.48],
  [0.02, 2.13, 0.69],
  [-0.72, 1.83, -0.02],
  [0.73, 1.98, -0.15],
  [-0.16, 2.12, -0.58],
];
sites.forEach((c, i) => {
  const g = new T.Group();
  root.add(g);
  g.position.set(...c);
  fruits.push(g);
  branch([0, 0.05, 0], [0.018, -0.12, 0], 0.017, 0.012, stem, g);
  const f = mesh(fruitGeo, gold, g);
  f.position.set(0.018, -0.365, 0);
  f.rotation.z = i % 2 ? -0.2 : 0.19;
  f.rotation.y = ((i % 3) - 1) * 0.48;
  oval(0.015, -0.107, 0, 0.035, 0.018, 0.03, stem, g);
  const l = mesh(leafGeo, greens[1], g);
  l.position.y = -0.05;
  l.scale.set(0.38, 0.38, 0.38);
  l.rotation.y = i % 2 ? 1.2 : -1.2;
  l.rotation.x = 0.42;
});
return {
  update(t, night, d) {
    gold.color.set(d.fruitColor || "#ffca32");
    greens[0].color.set(d.color || "#82bd58");
    sprays.forEach((g, i) => {
      g.rotation.z = 0.028 * Math.sin(t * 1.3 + i * 1.7);
      g.rotation.x = 0.021 * Math.sin(t * 0.95 + i);
    });
    fruits.forEach((g, i) => {
      g.visible = i < Math.max(0, Math.floor(d.fruit ?? 1));
      g.rotation.z = 0.055 * Math.sin(t * 1.45 + i * 1.8);
      g.rotation.x = 0.035 * Math.cos(t * 1.1 + i);
    });
  },
};
