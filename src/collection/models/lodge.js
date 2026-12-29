const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.83 });
const wood = mat("#b97848"),
  gold = mat("#efb85d"),
  cream = mat("#fff0cc"),
  dark = mat("#815039"),
  roof = mat(p.color),
  bed = mat(p.bedColor),
  blue = mat("#91b7d5"),
  pink = mat("#f6b6ac");
function mesh(g, m, x, y, z) {
  const a = new THREE.Mesh(g, m);
  a.position.set(x, y, z);
  root.add(a);
  return a;
}
function box(w, h, l, r, m, x, y, z) {
  return mesh(new THREE.RoundedBoxGeometry(w, h, l, 3, r), m, x, y, z);
}
function ball(a, b, c, m, x, y, z) {
  const q = mesh(new THREE.SphereGeometry(1, 16, 12), m, x, y, z);
  q.scale.set(a, b, c);
  return q;
}
function rod(a, b, r, m) {
  const u = new THREE.Vector3(...a),
    v = new THREE.Vector3(...b),
    k = v.clone().sub(u),
    q = mesh(new THREE.CylinderGeometry(r, r, k.length(), 12), m, ...u.clone().lerp(v, 0.5).toArray());
  q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), k.normalize());
  return q;
}
box(3.48, 0.16, 3.05, 0.075, wood, 0, 0.08, 0);
for (let i = -3; i <= 3; i++) box(0.47, 0.065, 2.96, 0.025, i % 2 ? gold : wood, i * 0.48, 0.17, 0);
box(2.72, 0.28, 2.38, 0.135, bed, 0, 0.29, 0.04);
box(2.51, 0.14, 2.18, 0.068, cream, 0, 0.42, 0.04);
for (let i = -2; i <= 2; i++)
  for (let j = -1; j <= 1; j++) ball(0.043, 0.022, 0.043, gold, i * 0.46, 0.493, j * 0.58);
box(1.78, 0.32, 0.52, 0.15, bed, 0, 0.55, -0.89);
for (const s of [-1, 1]) {
  for (const z of [-1.33, 1.33]) {
    box(0.2, 2.72, 0.2, 0.045, wood, s * 1.58, 1.51, z);
    box(0.31, 0.29, 0.31, 0.055, dark, s * 1.58, 0.31, z);
    box(0.29, 0.17, 0.29, 0.04, gold, s * 1.58, 2.62, z);
    rod([s * 1.58, 2.17, z], [s * 1.08, 2.77, z], 0.075, wood);
  }
  box(0.16, 0.22, 3.12, 0.04, wood, s * 1.58, 2.78, 0);
  for (let j = 0; j < 3; j++) box(0.12, 0.18, 2.66, 0.035, wood, s * 1.58, 0.5 + j * 0.27, 0);
  const panel = box(2.16, 0.2, 3.52, 0.085, roof, s * 0.91, 3.15, 0);
  panel.rotation.z = -s * 0.45;
  for (let j = -4; j <= 4; j++) {
    const tile = box(2.19, 0.105, 0.39, 0.05, roof, s * 0.93, 3.26, j * 0.385);
    tile.rotation.z = -s * 0.45;
    ball(0.15, 0.13, 0.195, roof, s * 1.9, 2.79, j * 0.385);
  }
  for (const z of [-1.76, 1.76]) rod([0, 3.7, z], [s * 1.96, 2.76, z], 0.095, cream);
}
for (let j = 0; j < 7; j++)
  box(3.12, 0.245, 0.12, 0.035, j % 2 ? wood : gold, 0, 0.38 + j * 0.29, -1.39);
box(3.38, 0.19, 0.19, 0.04, wood, 0, 2.79, 1.39);
rod([0, 3.68, -1.82], [0, 3.68, 1.82], 0.12, gold);
ball(0.48, 0.41, 0.12, cream, 0, 3.12, 1.8);
for (const s of [-1, 1]) {
  ball(0.15, 0.18, 0.07, blue, s * 0.19, 3.14, 1.925);
  ball(0.09, 0.11, 0.035, pink, s * 0.22, 3.14, 1.98);
}
ball(0.2, 0.2, 0.105, blue, 0, 3.15, 1.98);
for (const s of [-1, 1]) ball(0.023, 0.028, 0.018, dark, s * 0.087, 3.17, 2.076);
rod([0, 3.12, 2.075], [0, 2.98, 2.12], 0.052, blue);
ball(0.067, 0.052, 0.055, blue, 0.036, 2.98, 2.12);
const lamp = mat("#ffdc83");
lamp.emissive.set("#ffae45");
for (const s of [-1, 1]) {
  rod([s * 1.51, 2.74, 1.6], [s * 1.51, 2.47, 1.6], 0.022, dark);
  ball(0.115, 0.16, 0.115, lamp, s * 1.51, 2.34, 1.6);
  for (const y of [2.19, 2.49]) box(0.22, 0.055, 0.22, 0.025, gold, s * 1.51, y, 1.6);
}
return {
  update(t, night, d) {
    roof.color.set(d.color);
    bed.color.set(d.bedColor);
    lamp.emissiveIntensity = night ? 0.85 + 0.09 * Math.sin(t * 2) : 0.12;
  },
};
