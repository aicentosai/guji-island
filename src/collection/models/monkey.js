const T = THREE;
const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.8 });
const fur = mat(p.color),
  cream = mat(p.bellyColor),
  dark = mat("#402c31"),
  pink = mat("#f5a497"),
  white = mat("#fffdf3"),
  tuft = mat("#815039");
function group(parent, x, y, z) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
const geo = new T.SphereGeometry(1, 18, 12);
function ball(parent, m, x, y, z, a, b, c) {
  const o = new T.Mesh(geo, m);
  parent.add(o);
  o.position.set(x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function line(parent, m, pts, r) {
  const o = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))), 24, r, 8, false),
    m,
  );
  parent.add(o);
  return o;
}
const body = group(root, 0, 0.52, 0),
  head = group(body, 0, 0.405, 0.025);
ball(body, fur, 0, 0, 0, 0.286, 0.364, 0.24);
ball(body, cream, 0, -0.024, 0.154, 0.213, 0.277, 0.106);
ball(head, fur, 0, 0, 0, 0.402, 0.354, 0.327);
const eyes = [],
  legs = [],
  arms = [];
for (const s of [-1, 1]) {
  ball(head, fur, s * 0.382, 0.012, -0.018, 0.174, 0.183, 0.1);
  ball(head, pink, s * 0.397, 0.013, 0.045, 0.116, 0.124, 0.058);
  ball(head, cream, s * 0.132, 0.008, 0.229, 0.207, 0.229, 0.12);
  const e = group(head, s * 0.143, 0.047, 0.343);
  ball(e, dark, 0, 0, 0, 0.047, 0.066, 0.033);
  ball(e, white, -0.012, 0.024, 0.028, 0.013, 0.016, 0.008);
  eyes.push(e);
  ball(head, pink, s * 0.218, -0.072, 0.331, 0.054, 0.029, 0.016);
  const arm = group(body, s * 0.236, 0.132, 0);
  ball(arm, fur, s * 0.05, -0.145, 0, 0.091, 0.204, 0.092);
  const hand = group(arm, s * 0.083, -0.304, 0.025);
  ball(hand, cream, 0, 0, 0, 0.089, 0.099, 0.082);
  ball(hand, cream, -s * 0.065, 0.02, 0.047, 0.041, 0.05, 0.043);
  arms.push({ arm, s });
  const hip = group(root, s * 0.145, 0.349, -0.012);
  ball(hip, fur, 0, -0.109, 0, 0.113, 0.167, 0.118);
  const knee = group(hip, 0, -0.173, 0);
  ball(knee, fur, 0, -0.061, 0, 0.087, 0.118, 0.086);
  const foot = group(knee, 0, -0.112, 0.051);
  ball(foot, cream, 0, 0, 0, 0.112, 0.065, 0.151);
  for (let j = -1; j <= 1; j++) ball(foot, cream, j * 0.052, -0.006, 0.119, 0.036, 0.039, 0.048);
  legs.push({ hip, knee, foot, s });
}
ball(head, cream, 0, -0.107, 0.308, 0.183, 0.126, 0.079);
ball(head, dark, 0, -0.067, 0.387, 0.042, 0.026, 0.018);
line(
  head,
  dark,
  [
    [-0.075, -0.127, 0.377],
    [0, -0.158, 0.388],
    [0.075, -0.127, 0.377],
  ],
  0.009,
);
for (let i = -1; i <= 1; i++) {
  const o = ball(head, tuft, i * 0.054, 0.326, -0.015, 0.045, 0.092, 0.055);
  o.rotation.z = -0.39 - i * 0.18;
}
const tail = group(body, 0, -0.147, -0.18);
line(
  tail,
  fur,
  [
    [0, 0, 0],
    [0.23, -0.063, -0.24],
    [0.54, 0.035, -0.31],
    [0.659, 0.318, -0.29],
    [0.573, 0.51, -0.22],
    [0.397, 0.49, -0.177],
    [0.396, 0.366, -0.16],
    [0.48, 0.353, -0.15],
  ],
  0.047,
);
ball(tail, tuft, 0.48, 0.353, -0.15, 0.055, 0.055, 0.055);
return {
  update(t, night, d) {
    fur.color.set(d.color);
    cream.color.set(d.bellyColor);
    const m = d.moving ?? (d.walking ? 1 : 0),
      a = (d.travel ?? t * 0.5) * 10.6;
    body.position.y = 0.52 + 0.012 * Math.sin(t * 2.4) + m * 0.036 * Math.abs(Math.sin(a));
    body.rotation.z = 0.029 * Math.sin(t * 1.4) + m * 0.055 * Math.sin(a);
    head.rotation.y = 0.25 * Math.sin(t * 0.91);
    head.rotation.z = 0.093 * Math.sin(t * 1.25);
    head.rotation.x = 0.049 * Math.cos(t * 1.9);
    eyes.forEach((e) => (e.scale.y = 1 - 0.94 * Math.pow(Math.max(0, Math.cos(t * 1.65)), 90)));
    for (const { hip, knee, foot, s } of legs) {
      const q = a + (s < 0 ? Math.PI : 0),
        lift = Math.max(0, Math.sin(q)) * m;
      hip.rotation.x = 0.48 * Math.cos(q) * m - 0.29 * lift;
      knee.rotation.x = 0.59 * lift;
      foot.rotation.x = -hip.rotation.x - knee.rotation.x;
      hip.position.y = 0.349 + 0.065 * lift - 0.032 * m * Math.cos(q) ** 2;
    }
    for (const { arm, s } of arms) {
      arm.rotation.x = -s * 0.48 * Math.cos(a) * m - 0.14;
      arm.rotation.z =
        s *
        (0.108 + 0.037 * Math.sin(t * 2.8) + (s === 1 ? (1 - m) * 0.42 * (1 + Math.sin(t * 1.8)) : 0));
    }
    tail.rotation.y = 0.29 * (d.tailSwing ?? 1) * Math.sin(t * 1.85);
    tail.rotation.z = 0.13 * Math.cos(t * 2.1);
  },
};
