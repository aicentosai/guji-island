const T = THREE;
const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.46, metalness: 0.12 });
const blue = mat(p.color),
  light = mat("#77caff"),
  navy = mat("#24589f"),
  silver = mat("#e1f5ff"),
  aqua = mat("#65ecf8");
const L = p.span,
  W = p.width,
  H = p.rise,
  A = p.arch;
const h = (u) => H * u + 4 * A * u * (1 - u);
const z = (u) => (u - 0.5) * L;
const tilt = (u) => -Math.atan((H + 4 * A * (1 - 2 * u)) / L);
function mesh(g, m, x, y, b) {
  const o = new T.Mesh(g, m);
  root.add(o);
  o.position.set(x, y, b);
  return o;
}
function box(m, x, y, b, w, d, l, r) {
  return mesh(new T.RoundedBoxGeometry(w, d, l, 3, r), m, x, y, b);
}
function rail(x, y, r, m) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    pts.push(new T.Vector3(x, h(u) + y, z(u)));
  }
  return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, r, 10, false), m, 0, 0, 0);
}
const gems = [];
for (let i = 0; i < 22; i++) {
  const u = (i + 0.5) / 22;
  const o = box(
    i % 3 === 1 ? light : blue,
    0,
    h(u) - 0.065,
    z(u),
    W,
    0.13,
    L / 22 / Math.cos(tilt(u)) + 0.007,
    0.025,
  );
  o.rotation.x = tilt(u);
}
for (const s of [-1, 1]) {
  const x = s * (W / 2 - 0.065);
  rail(x, -0.142, 0.091, navy);
  rail(x, 0.5, 0.046, light);
  rail(x, 0.235, 0.025, blue);
  rail(x, 0.545, 0.014, silver);
  for (let i = 0; i <= 6; i++) {
    const u = i / 6,
      y = h(u),
      b = z(u);
    box(navy, x, y + 0.25, b, 0.091, 0.59, 0.091, 0.023);
    box(silver, x, y + 0.073, b, 0.145, 0.105, 0.145, 0.026);
    box(silver, x, y + 0.509, b, 0.137, 0.065, 0.137, 0.018);
    const gem = mesh(new T.OctahedronGeometry(0.095, 0), aqua, x, y + 0.632, b);
    gem.scale.y = 1.27;
    gems.push(gem);
  }
}
return {
  update(t, night, d) {
    blue.color.set(d.color);
    aqua.emissive.set("#298ed2");
    aqua.emissiveIntensity = night ? 0.54 : 0.13;
    gems.forEach((g, i) => (g.rotation.y = t * 0.65 + i * 0.4));
  },
};
