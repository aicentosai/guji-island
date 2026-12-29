const group = new THREE.Group();
root.add(group);
const mat = (c, r = 0.52, m = 0) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const blue = mat(p.color, 0.4),
  gold = mat(p.finColor, 0.35, 0.18),
  cream = mat("#e2f6ff"),
  eye = mat("#142747", 0.22),
  white = mat("#fffef0"),
  pink = mat("#ffafaf"),
  line = mat("#284775"),
  honey = mat("#ffe49a");
const star = mat("#fff3bb");
star.emissive.set("#ffe38a");
star.emissiveIntensity = 0.38;
function ball(parent, material, x, y, z, a, b, c) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material);
  o.position.set(x, y, z);
  o.scale.set(a, b, c);
  parent.add(o);
  return o;
}
function pivot(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function stroke(parent, material, pts, r) {
  const path = new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v)));
  const o = new THREE.Mesh(new THREE.TubeGeometry(path, 16, r, 7, false), material);
  parent.add(o);
  return o;
}
const body = ball(group, blue, 0, 0.58, 0.1, 0.69, 0.56, 0.88);
ball(group, cream, 0, 0.393, 0.2, 0.615, 0.383, 0.767);
const tail = pivot(group, 0, 0.58, -0.45);
const stem = ball(tail, blue, 0, 0.025, -0.35, 0.36, 0.305, 0.53);
stem.rotation.x = 0.17;
const flukes = pivot(tail, 0, 0.13, -0.74);
const fins = [],
  eyes = [];
for (const s of [-1, 1]) {
  const f = pivot(group, s * 0.52, 0.46, 0.08);
  fins.push(f);
  const wing = ball(f, gold, s * 0.28, 0, -0.1, 0.405, 0.105, 0.207);
  wing.rotation.y = s * 0.42;
  const edge = ball(f, honey, s * 0.34, 0.052, -0.073, 0.258, 0.055, 0.073);
  edge.rotation.y = s * 0.42;
  const lobe = ball(flukes, gold, s * 0.235, 0.03, -0.12, 0.32, 0.09, 0.185);
  lobe.rotation.y = s * 0.52;
  lobe.rotation.z = s * 0.22;
  const tip = ball(flukes, honey, s * 0.31, 0.096, -0.145, 0.19, 0.032, 0.066);
  tip.rotation.y = s * 0.52;
  tip.rotation.z = s * 0.22;
  const e = pivot(group, s * 0.402, 0.623, 0.807);
  e.rotation.y = s * 0.55;
  eyes.push(e);
  ball(e, eye, 0, 0, 0, 0.087, 0.109, 0.053);
  ball(e, white, -0.022, 0.037, 0.045, 0.027, 0.031, 0.015);
  ball(e, white, 0.023, -0.027, 0.048, 0.012, 0.012, 0.009);
  const cheek = ball(group, pink, s * 0.462, 0.49, 0.715, 0.088, 0.039, 0.026);
  cheek.rotation.y = s * 0.68;
  stroke(
    group,
    line,
    [
      [s * 0.33, 0.795, 0.806],
      [s * 0.385, 0.817, 0.771],
      [s * 0.432, 0.807, 0.738],
    ],
    0.012,
  );
}
stroke(
  group,
  line,
  [
    [-0.133, 0.477, 0.955],
    [-0.068, 0.442, 0.963],
    [0, 0.432, 0.968],
    [0.068, 0.442, 0.963],
    [0.133, 0.477, 0.955],
  ],
  0.013,
);
const dorsal = ball(group, gold, 0, 1.036, -0.28, 0.095, 0.202, 0.199);
dorsal.rotation.x = -0.48;
ball(group, honey, 0, 1.182, -0.355, 0.06, 0.062, 0.085);
const shape = new THREE.Shape();
for (let i = 0; i < 8; i++) {
  const a = (i * Math.PI) / 4,
    r = i % 2 ? 0.29 : 1;
  const x = Math.sin(a) * r,
    y = Math.cos(a) * r * 1.22;
  if (!i) shape.moveTo(x, y);
  else shape.lineTo(x, y);
}
shape.closePath();
const sg = new THREE.ExtrudeGeometry(shape, {
  depth: 0.09,
  bevelEnabled: true,
  bevelThickness: 0.035,
  bevelSize: 0.035,
  bevelSegments: 2,
});
const sparkles = [];
for (let i = 0; i < 47; i++) {
  const az = i * 2.39996,
    up = 0.12 + 0.85 * (((i * 17) % 47) / 47),
    rr = Math.sqrt(1 - up * up),
    x = rr * Math.sin(az),
    z = rr * Math.cos(az);
  if (z > 0.54 && up < 0.47) continue;
  const pos = new THREE.Vector3(x * 0.69, 0.58 + up * 0.56, 0.1 + z * 0.88);
  const n = new THREE.Vector3(x / 0.69, up / 0.56, z / 0.88).normalize();
  pos.addScaledVector(n, 0.006);
  if (i % 3 === 0) {
    const a = new THREE.Mesh(sg, star);
    a.position.copy(pos);
    a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    a.rotateZ(i * 0.37);
    const k = 0.029 + (0.017 * (i % 5)) / 4;
    a.scale.setScalar(k);
    group.add(a);
    sparkles.push([a, k]);
  } else {
    const k = 0.009 + (0.008 * (i % 4)) / 3;
    ball(group, i % 2 ? white : star, pos.x, pos.y, pos.z, k, k, k);
  }
}
return {
  update(t, night, d) {
    blue.color.set(d.color);
    gold.color.set(d.finColor);
    const u = t * (d.flutter ?? 1);
    group.position.y = 0.085 * Math.sin(u * 1.45);
    group.rotation.x = 0.048 * Math.sin(u * 1.45 + 0.6);
    group.rotation.z = 0.038 * Math.sin(u * 1.1);
    tail.rotation.x = 0.23 * Math.sin(u * 2.35);
    flukes.rotation.x = 0.29 * Math.sin(u * 2.35 - 0.8);
    fins.forEach((f, i) => {
      f.rotation.z = (i ? 1 : -1) * (-0.25 + 0.35 * Math.sin(u * 2.35 + 0.55));
      f.rotation.x = 0.12 * Math.cos(u * 2.35);
    });
    const blink = 1 - 0.94 * Math.pow(Math.max(0, Math.cos(t * 1.47)), 90);
    eyes.forEach((e) => (e.scale.y = blink));
    sparkles.forEach(([a, k], i) => a.scale.setScalar(k * (1 + 0.16 * Math.sin(t * 2.5 + i * 1.7))));
    star.emissiveIntensity = night ? 0.95 : 0.38;
  },
};
