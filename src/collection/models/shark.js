const T = THREE;
const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.43, metalness: 0.06 });
const skin = mat(p.color),
  belly = mat(p.bellyColor),
  fin = mat("#426b88"),
  dark = mat("#142d40"),
  mouth = mat("#753e4b"),
  tooth = mat("#fff9e8"),
  shine = mat("#ffffff");
function group(a, x, y, z) {
  const g = new T.Group();
  a.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(a, g, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m);
  a.add(o);
  o.position.set(x, y, z);
  return o;
}
const sphere = new T.SphereGeometry(1, 24, 16);
function ball(a, m, x, y, z, w, h, l) {
  const o = mesh(a, sphere, m, x, y, z);
  o.scale.set(w, h, l);
  return o;
}
function blade(a, m, pts, thick, axis) {
  const v = [],
    idx = [];
  const c = [0, 0, 0];
  for (const q of pts) for (let j = 0; j < 3; j++) c[j] += q[j] / pts.length;
  for (const q of pts) v.push(...q);
  for (const s of [-1, 1]) {
    const q = c.slice();
    q[axis] += s * thick;
    v.push(...q);
  }
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    idx.push(i, j, n, j, i, n + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  m.side = T.DoubleSide;
  return mesh(a, g, m);
}
const body = group(root, 0, -0.19, 0);
ball(body, skin, 0, 0, 0.06, 0.405, 0.388, 1.06);
ball(body, belly, 0, -0.129, 0.108, 0.383, 0.278, 0.993);
ball(body, skin, 0, 0.025, 0.782, 0.359, 0.265, 0.494);
ball(body, belly, 0, -0.077, 0.928, 0.323, 0.141, 0.336);
blade(
  body,
  fin,
  [
    [0, 0.27, 0.35],
    [0, 0.55, 0.12],
    [0, 0.89, -0.27],
    [0, 0.57, -0.24],
    [0, 0.32, -0.43],
  ],
  0.073,
  0,
);
blade(
  body,
  fin,
  [
    [0, 0.15, -0.62],
    [0, 0.34, -0.88],
    [0, 0.12, -0.9],
  ],
  0.033,
  0,
);
const flippers = [];
for (const s of [-1, 1]) {
  const f = group(body, s * 0.29, -0.065, 0.29);
  blade(
    f,
    skin,
    [
      [0, 0, 0.18],
      [s * 0.33, -0.055, -0.02],
      [s * 0.72, -0.15, -0.54],
      [s * 0.45, -0.105, -0.5],
      [0, -0.035, -0.32],
    ],
    0.052,
    1,
  );
  flippers.push({ f, s });
  ball(body, dark, s * 0.314, 0.068, 0.925, 0.054, 0.058, 0.068);
  ball(body, shine, s * 0.349, 0.091, 0.96, 0.016, 0.017, 0.018);
  ball(body, dark, s * 0.148, 0.014, 1.238, 0.029, 0.014, 0.016);
  for (let i = 0; i < 5; i++) {
    const z = 0.51 - i * 0.067,
      x = s * (0.354 + i * 0.009);
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(x * 0.97, 0.119, z),
      new T.Vector3(x + 0.009 * s, 0.012, z - 0.027),
      new T.Vector3(x * 0.98, -0.109, z - 0.02),
    ]);
    mesh(body, new T.TubeGeometry(curve, 8, 0.009, 6, false), dark);
  }
}
const jaw = group(body, 0, -0.139, 0.692);
ball(jaw, belly, 0, -0.074, 0.242, 0.284, 0.106, 0.335);
ball(jaw, mouth, 0, 0.008, 0.249, 0.264, 0.038, 0.313);
ball(body, mouth, 0, -0.139, 0.965, 0.274, 0.034, 0.287);
for (let i = -5; i <= 5; i++) {
  const x = i * 0.045,
    z = Math.sqrt(1 - (x / 0.273) ** 2) * 0.25;
  const a = mesh(body, new T.ConeGeometry(0.025, 0.077, 5), tooth, x, -0.175, 0.975 + z);
  a.rotation.z = Math.PI;
  mesh(jaw, new T.ConeGeometry(0.021, 0.054, 5), tooth, x, 0.036, 0.257 + z);
}
const tail = group(body, 0, 0, -0.535);
ball(tail, skin, 0, 0, -0.281, 0.243, 0.245, 0.563);
ball(tail, belly, 0, -0.092, -0.245, 0.211, 0.153, 0.49);
const tip = group(tail, 0, 0, -0.664);
ball(tip, skin, 0, 0.022, -0.107, 0.117, 0.135, 0.25);
blade(
  tip,
  fin,
  [
    [0, 0.025, 0.046],
    [0, 0.26, -0.17],
    [0, 0.606, -0.49],
    [0, 0.247, -0.418],
    [0, 0.04, -0.293],
    [0, -0.31, -0.482],
    [0, -0.263, -0.247],
    [0, -0.075, 0.018],
  ],
  0.062,
  0,
);
let open = 0;
return {
  update(t, night, d) {
    skin.color.set(d.color);
    belly.color.set(d.bellyColor);
    const a = t * 4.8 * (d.swimRate ?? 1);
    tail.rotation.y = 0.29 * Math.sin(a);
    tip.rotation.y = 0.42 * Math.sin(a - 0.71);
    body.rotation.y = 0.055 * Math.sin(a + 0.5);
    body.rotation.z = 0.042 * Math.sin(a * 0.5);
    body.position.y = -0.19 + 0.027 * Math.sin(t * 2.2);
    open += ((d.jawOpen ?? 0) - open) * 0.17;
    jaw.rotation.x = 0.055 + open * 0.66;
    for (const { f, s } of flippers) f.rotation.z = s * 0.055 * Math.sin(a * 0.5);
  },
};
