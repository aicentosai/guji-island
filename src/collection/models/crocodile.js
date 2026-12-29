const T = THREE;
function group(a, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  a.add(g);
  g.position.set(x, y, z);
  return g;
}
function mat(c) {
  return new T.MeshStandardMaterial({ color: c, roughness: 0.72 });
}
const green = mat(p.color),
  belly = mat(p.bellyColor),
  ridge = mat("#416e43"),
  lime = mat("#94b957"),
  ivory = mat("#fff8dc"),
  mouth = mat("#8d4148"),
  tongue = mat("#e98c86"),
  black = mat("#292035"),
  amber = mat("#ffbc42"),
  white = mat("#fffdf4"),
  blue = mat("#78dbfa"),
  brow = mat("#67372e");
const sphere = new T.SphereGeometry(1, 16, 12);
function ball(a, m, x, y, z, u, v, w) {
  const o = new T.Mesh(sphere, m);
  a.add(o);
  o.position.set(x, y, z);
  o.scale.set(u, v, w);
  return o;
}
function box(a, m, x, y, z, u, v, w, r) {
  const o = new T.Mesh(new T.RoundedBoxGeometry(u, v, w, 3, r), m);
  a.add(o);
  o.position.set(x, y, z);
  return o;
}
function cone(a, m, x, y, z, r, h, down = false) {
  const o = new T.Mesh(new T.ConeGeometry(r, h, 10), m);
  a.add(o);
  o.position.set(x, y, z);
  if (down) o.rotation.x = Math.PI;
  return o;
}
function tube(a, m, pts, r) {
  const o = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))), 12, r, 7, false),
    m,
  );
  a.add(o);
  return o;
}
const croc = group(root),
  body = group(croc, 0, 0.045, 0);
ball(body, green, 0, 0, -0.12, 0.49, 0.325, 0.87);
ball(body, belly, 0, -0.13, -0.09, 0.455, 0.235, 0.795);
const legs = [];
for (const s of [-1, 1]) {
  for (const f of [-1, 1]) {
    const leg = group(body, s * 0.36, -0.06, f * 0.43 - 0.12);
    ball(leg, green, s * 0.136, -0.033, -0.04, 0.21, 0.12, 0.145).rotation.y = s * 0.35;
    ball(leg, lime, s * 0.26, -0.086, 0.04, 0.135, 0.066, 0.17);
    for (let j = -1; j <= 1; j++)
      ball(leg, ivory, s * 0.263 + j * 0.063, -0.084, 0.177 - Math.abs(j) * 0.024, 0.024, 0.023, 0.048);
    legs.push({ leg, s, f });
  }
}
for (let j = 0; j < 5; j++)
  for (let i = -1; i <= 1; i++) {
    const z = 0.38 - j * 0.245;
    const sc = box(
      body,
      i === 0 ? ridge : lime,
      i * 0.199,
      0.296 - 0.034 * Math.abs(i) - 0.09 * Math.pow(z + 0.1, 2),
      z,
      0.149,
      0.103,
      0.195,
      0.044,
    );
    sc.rotation.z = -i * 0.22;
  }
const tail = [];
let parent = body;
for (let i = 0; i < 7; i++) {
  const joint = group(parent, 0, i === 0 ? -0.02 : 0, i === 0 ? -0.685 : -0.184);
  const r = 0.318 - i * 0.041;
  ball(joint, green, 0, 0, -0.088, r, r * 0.69, 0.234);
  ball(joint, ridge, 0, r * 0.68, -0.087, r * 0.33, r * 0.28, 0.122);
  tail.push(joint);
  parent = joint;
}
const head = group(body, 0, 0.06, 0.52);
ball(head, green, 0, 0.025, 0.13, 0.412, 0.263, 0.39);
const upper = group(head, 0, 0.04, 0.165),
  lower = group(head, 0, -0.075, 0.148);
box(upper, green, 0, 0.02, 0.371, 0.685, 0.224, 0.844, 0.108);
ball(upper, green, 0, 0.029, 0.733, 0.337, 0.119, 0.203);
box(upper, mouth, 0, -0.082, 0.413, 0.584, 0.042, 0.793, 0.02);
box(lower, belly, 0, -0.048, 0.403, 0.652, 0.157, 0.853, 0.075);
ball(lower, belly, 0, -0.04, 0.776, 0.316, 0.082, 0.166);
box(lower, mouth, 0, 0.025, 0.435, 0.568, 0.035, 0.791, 0.016);
ball(lower, tongue, 0, 0.045, 0.419, 0.208, 0.027, 0.31);
const eyes = [];
for (const s of [-1, 1]) {
  ball(head, green, s * 0.245, 0.226, 0.205, 0.153, 0.166, 0.175);
  const eye = group(head, s * 0.263, 0.262, 0.314);
  ball(eye, amber, 0, 0, 0, 0.099, 0.105, 0.077);
  ball(eye, black, 0, 0, 0.064, 0.026, 0.076, 0.022);
  ball(eye, white, -0.023, 0.037, 0.083, 0.016, 0.019, 0.01);
  eyes.push(eye);
  ball(upper, ridge, s * 0.172, 0.137, 0.754, 0.065, 0.033, 0.08);
  ball(upper, black, s * 0.172, 0.159, 0.768, 0.035, 0.014, 0.043);
  for (let j = 0; j < 6; j++) {
    cone(upper, ivory, s * 0.281, -0.113, 0.136 + j * 0.128, 0.033, j % 2 === 0 ? 0.112 : 0.083, true);
    cone(lower, ivory, s * 0.287, 0.063, 0.194 + j * 0.119, 0.029, 0.086);
  }
}
const face = group(root);
const frightenedEyes = [];
for (const s of [-1, 1]) {
  const eye = group(face, s * 0.153, 0.047, 0.012);
  ball(eye, white, 0, 0, 0, 0.112, 0.135, 0.043);
  ball(eye, black, -s * 0.013, 0.002, 0.039, 0.047, 0.069, 0.021);
  ball(eye, white, -0.026, 0.035, 0.06, 0.017, 0.023, 0.009);
  frightenedEyes.push(eye);
  tube(
    face,
    brow,
    [
      [s * 0.061, 0.222, 0.008],
      [s * 0.134, 0.206, 0.016],
      [s * 0.232, 0.161, 0.005],
    ],
    0.016,
  );
}
ball(face, black, 0, -0.141, 0.026, 0.077, 0.094, 0.035);
ball(face, tongue, 0, -0.183, 0.056, 0.049, 0.029, 0.009);
const sweat = group(face, 0.303, 0.128, 0.018);
ball(sweat, blue, 0, 0, 0, 0.046, 0.062, 0.033);
cone(sweat, blue, 0, 0.065, 0, 0.044, 0.096);
ball(sweat, white, -0.014, 0.009, 0.032, 0.012, 0.022, 0.008);
return {
  update(t, n, d) {
    green.color.set(d.color);
    belly.color.set(d.bellyColor);
    croc.rotation.y = d.heading ?? 0;
    const a = t * 3.6 * (d.swimRate ?? 1),
      open = Math.max(0, Math.min(1, d.jawOpen ?? 0));
    body.position.y = 0.045 + 0.024 * Math.sin(a * 0.7);
    body.rotation.z = 0.035 * Math.sin(a);
    head.rotation.y = 0.055 * Math.sin(a - 0.5);
    upper.rotation.x = -open * 0.32;
    lower.rotation.x = open * 0.53;
    tail.forEach((j, i) => {
      j.rotation.y = 0.19 * Math.sin(a - i * 0.47);
      j.rotation.x = 0.035 * Math.sin(a * 0.6 + i * 0.3);
    });
    legs.forEach(({ leg, s, f }) => {
      leg.rotation.y = s * (0.35 + 0.51 * Math.sin(a + f * 1.4 + s * 1.5));
      leg.rotation.x = 0.19 * Math.cos(a + s * f);
    });
    eyes.forEach((e) => (e.scale.y = 1 - 0.9 * Math.pow(Math.max(0, Math.cos(t * 1.15)), 100)));
    face.visible = !!d.scared;
    if (face.visible) {
      face.position.set(d.faceX, d.faceY + 0.008 * Math.sin(t * 22), d.faceZ);
      face.rotation.y = d.faceYaw ?? 0;
      frightenedEyes.forEach((e) => (e.scale.y = 1 + 0.045 * Math.sin(t * 19)));
      sweat.position.y = 0.125 - 0.057 * ((t * 1.65) % 1);
    }
  },
};
