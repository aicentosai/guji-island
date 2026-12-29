const T = THREE;
const group = new T.Group();
root.add(group);
const mat = (color, r = 0.83) => new T.MeshStandardMaterial({ color, roughness: r, side: T.DoubleSide });
const accent = mat(p.color),
  cream = mat(p.cream),
  edge = mat("#ffe3ad"),
  rope = mat("#af7043"),
  dark = mat("#875034"),
  honey = mat("#d9954e"),
  straw = mat("#f1bf76"),
  inside = mat("#69422f");
function mesh(g, m, parent = group) {
  const a = new T.Mesh(g, m);
  parent.add(a);
  return a;
}
function tube(points, r, m, parent = group) {
  return mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(points), Math.max(6, points.length * 2), r, 5, false),
    m,
    parent,
  );
}
function ring(y, r, w, m, parent = group) {
  const a = mesh(new T.TorusGeometry(r, w, 7, 36), m, parent);
  a.rotation.x = Math.PI / 2;
  a.position.y = y;
  return a;
}
const n = Math.max(6, Math.min(20, Math.round(p.panels / 2) * 2)),
  tau = Math.PI * 2;
const profile = new T.CatmullRomCurve3(
  [
    [0.112, 0.573],
    [0.155, 0.66],
    [0.302, 0.805],
    [0.442, 1.015],
    [0.475, 1.208],
    [0.43, 1.392],
    [0.303, 1.535],
    [0.138, 1.607],
    [0.012, 1.625],
  ].map(([x, y]) => new T.Vector3(x, y, 0)),
);
function point(i, u, v) {
  const q = profile.getPoint(v),
    a = (tau * (i + u)) / n,
    r = q.x * (1 + 0.047 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v));
  return new T.Vector3(
    Math.sin(a) * r,
    q.y - 0.018 * Math.sin(Math.PI * u) * Math.pow(1 - v, 8),
    Math.cos(a) * r,
  );
}
for (let i = 0; i < n; i++) {
  const g = new T.ParametricGeometry((u, v, out) => out.copy(point(i, u, v)), 6, 24);
  mesh(g, i % 2 ? cream : accent);
  tube(
    Array.from({ length: 19 }, (_, k) => point(i, 0, k / 18)),
    0.0038,
    edge,
  );
  const trim = Array.from({ length: 9 }, (_, k) =>
    point(i, k / 8, 0.068 - 0.024 * Math.sin((k * Math.PI) / 8)),
  );
  tube(trim, 0.006, edge);
}
ring(0.575, 0.115, 0.014, rope);
ring(0.604, 0.128, 0.008, edge);
const cap = mesh(new T.SphereGeometry(1, 20, 10), accent);
cap.scale.set(0.085, 0.025, 0.085);
cap.position.y = 1.622;
ring(1.622, 0.069, 0.007, edge);
const basket = new T.Group();
group.add(basket);
basket.position.y = 0.24;
const body = mesh(new T.CylinderGeometry(0.151, 0.116, 0.193, 24, 1, true), dark, basket);
body.position.y = -0.119;
const base = mesh(new T.CylinderGeometry(0.12, 0.113, 0.025, 24), honey, basket);
base.position.y = -0.222;
const floor = mesh(new T.CylinderGeometry(0.143, 0.14, 0.012, 24), inside, basket);
floor.position.y = -0.055;
for (let j = 0; j < 8; j++) {
  let y = -0.207 + j * 0.024,
    r = 0.119 + j * 0.0045;
  const pts = Array.from({ length: 65 }, (_, k) => {
    const a = (tau * k) / 64,
      s = r + 0.004 * Math.cos(a * 12 + j * Math.PI);
    return new T.Vector3(s * Math.sin(a), y, s * Math.cos(a));
  });
  tube(pts, 0.012, j % 2 ? straw : honey, basket);
}
for (let j = 0; j < 12; j++) {
  const a = (j * tau) / 12;
  tube(
    [0.116, 0.136, 0.154].map(
      (r, k) => new T.Vector3(r * Math.sin(a), -0.216 + k * 0.097, r * Math.cos(a)),
    ),
    0.007,
    rope,
    basket,
  );
}
ring(-0.022, 0.154, 0.017, honey, basket);
ring(-0.009, 0.153, 0.008, straw, basket);
ring(-0.215, 0.12, 0.009, rope, basket);
for (let j = 0; j < 4; j++) {
  const a = (tau * (j + 0.5)) / 4;
  const at = (r, y) => new T.Vector3(r * Math.sin(a), y, r * Math.cos(a));
  tube([at(0.15, 0.225), at(0.145, 0.39), at(0.186, 0.666), at(0.298, 0.802)], 0.0075, rope);
  const knot = mesh(new T.SphereGeometry(0.019, 10, 8), straw);
  knot.position.copy(at(0.15, 0.229));
}
const ribbon = mesh(new T.CylinderGeometry(0.156, 0.151, 0.035, 32, 1, true), accent, basket);
ribbon.position.y = -0.062;
const pin = mesh(new T.SphereGeometry(1, 12, 8), edge, basket);
pin.scale.set(0.027, 0.027, 0.011);
pin.position.set(0, -0.062, 0.157);
const phase = n * 0.58;
return {
  update(t, night, d) {
    const f = d.loft || 0;
    group.position.y = (0.014 + 0.032 * f) * Math.sin(t * 1.43 + phase);
    group.rotation.z = (0.024 + 0.052 * f) * Math.sin(t * 0.97 + phase);
    group.rotation.x = 0.023 * Math.sin(t * 1.18 + phase);
    basket.rotation.z = 0.045 * Math.sin(t * 1.32 + phase + 0.6);
    accent.color.set(d.color);
    cream.color.set(d.cream);
  },
};
