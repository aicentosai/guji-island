const T = THREE;
const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.77 });
const bark = mat("#966044"),
  wood = mat("#b67e55"),
  leaf = mat(p.color),
  green = mat("#539d60"),
  light = mat("#acdc75"),
  pink = mat("#ffc5d3"),
  gold = mat("#ffda77"),
  peach = mat(p.fruitColor),
  seam = mat("#e77c73");
function mesh(g, m, parent = root) {
  const o = new T.Mesh(g, m);
  parent.add(o);
  return o;
}
const sphere = new T.SphereGeometry(1, 16, 12);
function ball(parent, m, x, y, z, a, b, c) {
  const o = mesh(sphere, m, parent);
  o.position.set(x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function stem(parent, m, pts, r) {
  return mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))), 12, r, 8, false),
    m,
    parent,
  );
}
stem(
  root,
  bark,
  [
    [0, 0.02, 0],
    [-0.09, 0.47, 0.01],
    [0.07, 1.05, 0],
    [-0.02, 1.66, 0],
  ],
  0.135,
);
for (let i = 0; i < 5; i++) {
  const a = i * 1.257;
  stem(
    root,
    bark,
    [
      [0, 0.29, 0],
      [0.15 * Math.cos(a), 0.1, 0.15 * Math.sin(a)],
      [0.35 * Math.cos(a), 0.035, 0.35 * Math.sin(a)],
    ],
    0.06,
  );
}
const crowns = [
  [-0.59, 1.62, 0.06],
  [0.59, 1.73, 0.08],
  [0, 1.85, -0.48],
  [-0.23, 2.19, 0],
  [0.31, 2.08, 0.36],
];
const groups = [];
crowns.forEach((v, i) => {
  stem(
    root,
    i % 2 ? bark : wood,
    [[0, 0.86 + i * 0.11, 0], [v[0] * 0.65, 1.31 + i * 0.13, v[2] * 0.58], v],
    0.067,
  );
  const g = new T.Group();
  root.add(g);
  g.position.set(...v);
  groups.push(g);
  ball(g, i % 2 ? leaf : green, 0, 0, 0, 0.56, 0.39, 0.5);
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4 + i;
    const l = ball(
      g,
      [leaf, green, light][(i + j) % 3],
      0.39 * Math.cos(a),
      0.14 * Math.sin(j * 3.7),
      0.35 * Math.sin(a),
      0.245,
      0.125,
      0.192,
    );
    l.rotation.y = -a;
    l.rotation.z = 0.29 * Math.cos(a);
  }
});
const fruits = [];
for (const [x, y, z] of [
  [-0.72, 1.56, 0.44],
  [0.7, 1.65, 0.43],
  [-0.18, 2.13, 0.47],
  [0.27, 1.94, 0.78],
  [-0.95, 1.65, -0.13],
  [0.48, 2.02, -0.3],
]) {
  const g = new T.Group();
  root.add(g);
  g.position.set(x, y, z);
  fruits.push(g);
  stem(
    g,
    wood,
    [
      [0, 0.12, 0],
      [0.015, 0.012, 0],
      [0, -0.065, 0],
    ],
    0.016,
  );
  for (const s of [-1, 1]) ball(g, peach, s * 0.052, -0.17, 0, 0.131, 0.158, 0.15);
  stem(
    g,
    seam,
    [
      [0, -0.055, 0.079],
      [0, -0.15, 0.143],
      [0, -0.27, 0.098],
    ],
    0.008,
  );
  ball(g, green, 0.087, 0.008, 0, 0.114, 0.031, 0.055).rotation.z = 0.38;
}
for (const [x, y, z] of [
  [-0.86, 1.88, 0.29],
  [0.9, 1.92, 0.2],
  [0.04, 2.33, 0.35],
  [-0.4, 1.78, 0.48],
]) {
  for (let j = 0; j < 5; j++) {
    const a = j * 1.257;
    ball(root, pink, x + 0.066 * Math.cos(a), y + 0.066 * Math.sin(a), z, 0.05, 0.05, 0.035);
  }
  ball(root, gold, x, y, z + 0.03, 0.034, 0.034, 0.026);
}
return {
  update(t, night, d) {
    leaf.color.set(d.color);
    peach.color.set(d.fruitColor);
    groups.forEach((g, i) => (g.rotation.z = 0.028 * Math.sin(t * 1.3 + i)));
    fruits.forEach((g, i) => {
      g.visible = i < Math.floor(d.fruit ?? 6);
      g.rotation.z = 0.055 * Math.sin(t * 1.7 + i);
    });
  },
};
