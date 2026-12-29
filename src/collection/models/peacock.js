const T = THREE,
  pi = Math.PI;
function mat(c, m = 0.4, r = 0.3) {
  return new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
}
const copper = mat(p.copper, 0.72, 0.28),
  gold = mat("#efbd62", 0.75, 0.24),
  bronze = mat("#82452f", 0.65, 0.32),
  blue = mat(p.color, 0.46, 0.24),
  deep = mat("#153c79", 0.4, 0.26),
  aqua = mat("#45d9da", 0.4, 0.2),
  ink = mat("#17233c", 0.28, 0.18),
  white = mat("#fff6d9", 0.1, 0.23);
function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(parent, geo, m, x, y, z) {
  let a = new T.Mesh(geo, m);
  a.position.set(x, y, z);
  parent.add(a);
  return a;
}
const sphere = new T.SphereGeometry(1, 18, 12);
function oval(parent, m, x, y, z, a, b, c) {
  let o = mesh(parent, sphere, m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function ring(parent, m, x, y, z, r, w) {
  return mesh(parent, new T.TorusGeometry(r, w, 8, 28), m, x, y, z);
}
function rod(parent, m, x, y, z, r, h) {
  return mesh(parent, new T.CylinderGeometry(r, r, h, 12), m, x, y, z);
}
const fan = group(root, 0, 0.245, -0.125),
  plumes = [];
fan.rotation.x = -0.16;
for (let i = -6; i <= 6; i++) {
  let u = i / 6,
    g = group(fan, 0, 0, -Math.abs(i) * 0.009);
  plumes.push({ g, u });
  let L = 0.87 - 0.085 * u * u;
  let blade = oval(g, deep, 0, L * 0.57, 0, 0.102, L * 0.46, 0.026);
  oval(g, blue, 0, L * 0.58, 0.014, 0.093, L * 0.44, 0.024);
  oval(g, gold, 0, L * 0.43, 0.038, 0.008, L * 0.38, 0.007);
  oval(g, gold, 0, L * 0.85, 0.038, 0.071, 0.097, 0.013);
  oval(g, aqua, 0, L * 0.85, 0.049, 0.058, 0.082, 0.012);
  oval(g, deep, 0, L * 0.864, 0.059, 0.041, 0.056, 0.011);
  oval(g, blue, 0, L * 0.877, 0.069, 0.026, 0.035, 0.008);
}
for (let s of [-1, 1]) {
  rod(root, bronze, s * 0.087, 0.104, 0.053, 0.022, 0.145);
  oval(root, gold, s * 0.087, 0.038, 0.095, 0.062, 0.033, 0.095);
  oval(root, copper, s * 0.087, 0.111, 0.058, 0.034, 0.035, 0.034);
}
const body = group(root, 0, 0.285, 0.045);
oval(body, copper, 0, 0, 0, 0.215, 0.195, 0.263);
oval(body, gold, 0, -0.012, 0.187, 0.155, 0.146, 0.085);
oval(body, copper, 0, -0.005, 0.205, 0.139, 0.132, 0.08);
for (let s of [-1, 1]) {
  let w = oval(body, bronze, s * 0.176, 0.012, -0.018, 0.071, 0.134, 0.195);
  w.rotation.x = 0.36;
  let v = oval(body, copper, s * 0.192, 0.022, -0.012, 0.065, 0.118, 0.177);
  v.rotation.x = 0.36;
  for (let j = 0; j < 3; j++) {
    let a = oval(body, gold, s * 0.243, 0.055 - j * 0.039, -0.032 - j * 0.019, 0.009, 0.012, 0.09);
    a.rotation.x = 0.36;
  }
}
const neck = group(body, 0, 0.075, 0.147);
let n = oval(neck, copper, 0, 0.135, 0.017, 0.099, 0.19, 0.098);
n.rotation.x = 0.13;
for (let j = 0; j < 3; j++) {
  let a = ring(neck, gold, 0, 0.056 + j * 0.032, 0.008 + j * 0.005, 0.098 - j * 0.003, 0.009);
  a.rotation.x = pi / 2;
}
oval(neck, copper, 0, 0.294, 0.05, 0.145, 0.134, 0.145);
for (let s of [-1, 1]) {
  oval(neck, gold, s * 0.093, 0.316, 0.147, 0.043, 0.049, 0.029);
  oval(neck, ink, s * 0.095, 0.318, 0.158, 0.034, 0.038, 0.024);
  oval(neck, white, s * 0.088, 0.332, 0.179, 0.011, 0.012, 0.008);
}
let beak = mesh(neck, new T.ConeGeometry(0.048, 0.116, 12), gold, 0, 0.278, 0.222);
beak.rotation.x = pi / 2 + 0.12;
for (let j = -1; j <= 1; j++) {
  let a = group(neck, 0, 0.406, 0.032);
  a.rotation.z = j * 0.43;
  rod(a, gold, 0, 0.041, 0, 0.007, 0.083);
  oval(a, blue, 0, 0.091, 0, 0.022, 0.035, 0.018);
}
const gear = group(body, 0, -0.022, 0.284);
ring(gear, bronze, 0, 0, 0, 0.065, 0.013);
for (let j = 0; j < 10; j++) {
  let a = group(gear);
  a.rotation.z = (j * pi) / 5;
  mesh(a, new T.BoxGeometry(0.022, 0.026, 0.017), gold, 0, 0.069, 0);
}
for (let j = 0; j < 3; j++) {
  let a = rod(gear, gold, 0, 0, 0.004, 0.008, 0.119);
  a.rotation.z = (j * pi) / 3;
}
oval(gear, aqua, 0, 0, 0.016, 0.028, 0.028, 0.015);
const key = group(body, 0.203, 0.068, 0.01);
let shaft = rod(key, gold, 0.059, 0, 0, 0.014, 0.12);
shaft.rotation.z = pi / 2;
for (let s of [-1, 1]) {
  let a = ring(key, gold, 0.12, s * 0.038, 0, 0.037, 0.011);
  a.rotation.y = pi / 2;
}
return {
  update(t, night, d) {
    blue.color.set(d.color);
    copper.color.set(d.copper);
    let phase = (t * 2 * pi) / Math.max(2, d.period),
      f = 0.5 - 0.5 * Math.cos(phase);
    let open = f * f * (3 - 2 * f) * Math.max(0, Math.min(1, d.spread));
    for (let a of plumes) {
      a.g.rotation.z = -a.u * (0.22 + 1.13 * open);
      a.g.rotation.y = a.u * 0.09 * open;
    }
    fan.rotation.x = -0.19 + 0.07 * open;
    neck.rotation.y = 0.16 * Math.sin(t * 0.74);
    neck.rotation.x = 0.045 * Math.sin(t * 1.48);
    gear.rotation.z = -t * 0.48;
    key.rotation.x = t * 0.61;
    body.rotation.z = 0.017 * Math.sin(t * 1.48);
  },
};
