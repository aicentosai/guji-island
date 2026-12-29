const T = THREE;
const mat = (c, r = 0.75) => new T.MeshStandardMaterial({ color: c, roughness: r });
const rock = [mat("#798e91"), mat("#96a6a0"), mat("#a9b5a8"), mat("#71868b")],
  grass = mat(p.color),
  lime = mat("#acd978"),
  moss = mat("#579c69"),
  water = mat(p.waterColor, 0.22),
  foam = mat("#e1ffff", 0.28),
  deep = mat("#3cabbf", 0.3);
function mesh(g, m) {
  const o = new T.Mesh(g, m);
  root.add(o);
  return o;
}
const sphere = new T.SphereGeometry(1, 16, 12);
function oval(x, y, z, a, b, c, m) {
  const o = mesh(sphere, m);
  o.position.set(x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function hill(x, z, y, h, a, b, top, m, i) {
  const n = 16,
    vs = [],
    ix = [],
    rings = [
      [0, 0.86],
      [0.12, 1],
      [0.5, 0.91],
      [0.84, top + 0.08],
      [0.97, top],
      [1, top * 0.91],
    ];
  for (let k = 0; k < rings.length; k++)
    for (let j = 0; j < n; j++) {
      const u = (j * Math.PI * 2) / n,
        f = rings[k][1] * (1 + 0.055 * Math.sin(j * 3.1 + i) + 0.035 * Math.cos(j * 1.8 + i));
      vs.push(x + a * f * Math.cos(u), y + h * rings[k][0], z + b * f * Math.sin(u));
    }
  for (let k = 0; k < 5; k++)
    for (let j = 0; j < n; j++) {
      const v = k * n + j,
        w = k * n + ((j + 1) % n);
      ix.push(v, v + n, w, w, v + n, w + n);
    }
  const center = vs.length / 3;
  vs.push(x, y + h, z);
  for (let j = 0; j < n; j++) ix.push(center, 5 * n + ((j + 1) % n), 5 * n + j);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vs, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  mesh(g, m);
}
function peak(x, z, h, a, b, f, i) {
  hill(x, z, -0.12, h + 0.04, a, b, f, rock[i % 4], i);
  hill(x, z, h - 0.19, 0.19, a * f * 1.11, b * f * 1.11, 0.9, i % 2 ? grass : lime, i);
}
peak(0, 0, 0.55, 4.12, 3.55, 0.86, 1);
peak(-0.25, -1.12, 4.3, 2.48, 1.93, 0.56, 2);
peak(-1.19, -1.74, 5.24, 1.35, 1.24, 0.4, 3);
peak(1.38, -1.29, 3.83, 1.59, 1.52, 0.52, 0);
peak(-2.35, -0.57, 3.18, 1.28, 1.3, 0.61, 1);
peak(-1.85, 0.72, 2.25, 1.65, 1.48, 0.78, 3);
peak(1.65, 1.25, 1.65, 1.71, 1.46, 0.76, 1);
peak(2.65, -0.15, 2.59, 1.13, 1.29, 0.56, 2);
oval(0.06, 0.56, 2.17, 1.63, 0.12, 1.03, deep);
oval(0.06, 0.623, 2.17, 1.47, 0.083, 0.92, water);
oval(0.05, 4.31, -0.64, 0.83, 0.075, 0.62, water);
const path = new T.CatmullRomCurve3(
  [
    [0, 4.35, -0.77],
    [0, 4.35, -0.1],
    [0.03, 4.28, 0.24],
    [0.05, 3.98, 0.49],
    [0.04, 3.25, 0.72],
    [0.03, 2.39, 1.01],
    [0.03, 1.48, 1.32],
    [0.04, 0.72, 1.83],
  ].map((v) => new T.Vector3(...v)),
);
const sheet = new T.ParametricGeometry(
  (u, v, out) => {
    const q = path.getPoint(v),
      w = (u - 0.5) * (0.97 + 0.33 * v + 0.08 * Math.sin(v * 11));
    out.set(q.x + w, q.y + 0.018 * Math.cos(u * 24), q.z + 0.045 * Math.sin(u * 22 + v * 9));
  },
  20,
  48,
);
water.side = T.DoubleSide;
mesh(sheet, water);
const drops = [];
for (let i = 0; i < 24; i++) {
  const o = oval(0, 0, 0, 0.021 + (i % 3) * 0.009, 0.15, 0.024, i % 3 ? foam : deep);
  drops.push({ o, f: (i * 0.618) % 1, w: ((i * 7) % 23) / 23 - 0.48 });
}
const bubbles = [];
for (let i = 0; i < 20; i++) {
  const a = i * 2.4,
    r = 0.19 + (0.51 * (i % 5)) / 5;
  const o = oval(0.04 + Math.cos(a) * r, 0.74, 1.84 + Math.sin(a) * r * 0.52, 0.11, 0.1, 0.12, foam);
  bubbles.push(o);
}
for (let i = 0; i < 12; i++) {
  const a = i * 0.41 - 0.7;
  oval(
    0.04 + 1.57 * Math.cos(a),
    0.67,
    2.14 + 1.02 * Math.sin(a),
    0.17 + 0.08 * (i % 3),
    0.14 + 0.06 * (i % 2),
    0.2,
    rock[i % 4],
  );
}
for (const [x, y, z] of [
  [-2.7, 2.25, 1.05],
  [-1.25, 2.25, 1.31],
  [2.35, 1.65, 1.66],
  [1.08, 1.65, 1.81],
  [-1.27, 5.24, -1.7],
  [1.52, 3.83, -1.4],
  [-2.45, 3.18, -0.63],
  [2.7, 2.59, -0.1],
  [-2.73, 0.55, 1.92],
]) {
  for (let j = -1; j <= 1; j++) {
    const o = oval(x + j * 0.105, y + 0.1, z, 0.08, 0.19 + 0.045 * (j + 1), 0.06, j === 0 ? lime : moss);
    o.rotation.z = -j * 0.52;
  }
}
let clock = 0,
  last = 0;
return {
  update(t, night, d) {
    clock += Math.min(0.1, Math.max(0, t - last)) * (d.flow ?? 1);
    last = t;
    grass.color.set(d.color);
    water.color.set(d.waterColor);
    for (const q of drops) {
      const v = (q.f + clock * 0.57) % 1,
        a = path.getPoint(v),
        b = path.getTangent(v);
      q.o.position.copy(a);
      q.o.position.x += q.w * (0.94 + 0.32 * v);
      q.o.position.z += 0.058;
      q.o.position.y += 0.025;
      q.o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b);
      q.o.scale.y = 0.045 + 0.16 * Math.sin(Math.PI * v);
    }
    bubbles.forEach((o, i) => {
      o.position.y = 0.75 + 0.064 * Math.sin(clock * 5 + i * 2);
      o.scale.y = 0.085 + 0.041 * Math.cos(clock * 4 + i);
    });
  },
};
