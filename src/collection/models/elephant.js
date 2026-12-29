const T = THREE;
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function mat(c) {
  return new T.MeshStandardMaterial({ color: c, roughness: 0.78 });
}
const skin = mat(p.color),
  pink = mat("#efb2bd"),
  sole = mat("#779bbd"),
  ivory = mat("#fff1d5"),
  dark = mat("#343047"),
  white = mat("#fffdf4"),
  blush = mat("#efa6a7"),
  hair = mat("#537896"),
  crease = mat("#769bb9");
const geo = new T.SphereGeometry(1, 20, 14);
function ball(parent, m, x, y, z, a, b, c) {
  const o = new T.Mesh(geo, m);
  o.scale.set(a, b, c);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
function tube(parent, m, pts, r) {
  const curve = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)));
  const o = new T.Mesh(new T.TubeGeometry(curve, 12, r, 8, false), m);
  parent.add(o);
  return o;
}
const body = group(root, 0, 1.05, 0);
ball(body, skin, 0, 0, -0.12, 0.73, 0.69, 0.91);
ball(body, skin, 0, 0.16, -0.27, 0.66, 0.6, 0.77);
const legs = [];
for (const side of [-1, 1]) {
  for (const front of [-1, 1]) {
    const hip = group(root, side * 0.407, 0.86, front * 0.49 - 0.08);
    ball(hip, skin, 0, -0.24, 0, 0.238, 0.365, 0.245);
    const knee = group(hip, 0, -0.39, 0);
    ball(knee, skin, 0, -0.154, 0, 0.213, 0.283, 0.218);
    const foot = group(knee, 0, -0.32, 0.019);
    ball(foot, sole, 0, -0.068, 0, 0.238, 0.081, 0.256);
    ball(foot, skin, 0, 0, 0, 0.239, 0.149, 0.259);
    for (let j = -1; j <= 1; j++) {
      const nail = ball(
        foot,
        ivory,
        j * 0.099,
        -0.055,
        0.229 - Math.abs(j) * 0.026,
        0.049,
        0.052,
        0.034,
      );
      nail.rotation.y = j * 0.38;
    }
    legs.push({
      hip,
      knee,
      foot,
      side,
      front,
      phase: front === 1 ? (side === 1 ? 0 : 0.5) : side === 1 ? 0.75 : 0.25,
    });
  }
}
const head = group(body, 0, 0.39, 0.48);
ball(head, skin, 0, 0, 0.11, 0.651, 0.657, 0.615);
ball(head, skin, 0, -0.16, 0.31, 0.568, 0.442, 0.433);
const ears = [],
  eyes = [];
for (const s of [-1, 1]) {
  const ear = group(head, s * 0.46, 0.04, -0.04);
  const outer = ball(ear, skin, s * 0.335, 0, 0, 0.441, 0.572, 0.162);
  outer.rotation.z = -s * 0.22;
  const inner = ball(ear, pink, s * 0.354, -0.009, 0.075, 0.349, 0.465, 0.109);
  inner.rotation.z = -s * 0.22;
  ball(ear, skin, s * 0.268, -0.299, 0, 0.243, 0.248, 0.135);
  ears.push({ ear, s });
  const eye = group(head, s * 0.302, 0.035, 0.647);
  eye.rotation.y = s * 0.31;
  ball(eye, dark, 0, 0, 0, 0.069, 0.092, 0.042);
  ball(eye, white, -0.017, 0.034, 0.035, 0.022, 0.025, 0.012);
  eyes.push(eye);
  ball(head, blush, s * 0.403, -0.108, 0.584, 0.107, 0.056, 0.038).rotation.y = s * 0.54;
  tube(
    head,
    hair,
    [
      [s * 0.232, 0.193, 0.634],
      [s * 0.304, 0.222, 0.607],
      [s * 0.361, 0.203, 0.574],
    ],
    0.016,
  );
  tube(
    head,
    ivory,
    [
      [s * 0.221, -0.259, 0.621],
      [s * 0.263, -0.382, 0.737],
      [s * 0.277, -0.394, 0.838],
      [s * 0.271, -0.344, 0.901],
    ],
    0.046,
  );
  ball(head, ivory, s * 0.271, -0.344, 0.901, 0.044, 0.048, 0.045);
}
for (let i = -1; i <= 1; i++) {
  const tuft = ball(head, hair, i * 0.085, 0.614, 0.117, 0.061, 0.126 - Math.abs(i) * 0.027, 0.067);
  tuft.rotation.z = -0.36 - i * 0.24;
  tuft.rotation.x = -0.35;
}
const trunk = [];
let parent = head;
for (let i = 0; i < 9; i++) {
  const joint = group(parent, 0, i === 0 ? -0.115 : -0.139, i === 0 ? 0.666 : 0);
  const r = 0.19 - i * 0.011;
  ball(joint, skin, 0, -0.061, 0, r, 0.157, r * 0.96);
  if (i === 2 || i === 4 || i === 6) {
    tube(
      joint,
      crease,
      [
        [-r * 0.68, -0.067, r * 0.71],
        [0, -0.076, r * 0.966],
        [r * 0.68, -0.067, r * 0.71],
      ],
      0.009,
    );
  }
  trunk.push(joint);
  parent = joint;
}
ball(parent, skin, 0, -0.144, 0, 0.119, 0.077, 0.111);
for (const s of [-1, 1]) ball(parent, dark, s * 0.047, -0.207, 0.012, 0.026, 0.013, 0.038);
const tail = group(body, 0, 0.12, -0.934);
tube(
  tail,
  skin,
  [
    [0, 0, 0],
    [0, -0.211, -0.125],
    [0, -0.453, -0.12],
    [0, -0.613, -0.058],
  ],
  0.037,
);
ball(tail, hair, 0, -0.631, -0.055, 0.076, 0.127, 0.069);
let phase = 0,
  amount = 0,
  drink = 0,
  last = -1;
return {
  update(t, night, d) {
    const dt = last < 0 ? 0 : Math.min(0.1, Math.max(0, t - last));
    last = t;
    const k = 1 - Math.exp(-dt * 7);
    amount += ((d.walking ? 1 : 0) - amount) * k;
    drink += ((d.drinking ? 1 : 0) - drink) * k;
    phase = (phase + dt * 0.74 * amount) % 1;
    const tau = Math.PI * 2,
      a = phase * tau;
    const stride = Math.max(0.3, Math.min(1.5, d.stride ?? 1));
    skin.color.set(d.color || "#91b7d5");
    for (const leg of legs) {
      const q = (phase + leg.phase) % 1;
      const swing = q < 0.37;
      const u = swing ? q / 0.37 : (q - 0.37) / 0.63;
      const lift = swing ? Math.sin(Math.PI * u) : 0;
      const reach = swing ? -Math.cos(Math.PI * u) : 1 - 2 * u;
      const bend = lift * amount * (leg.front === 1 ? 0.47 : -0.42);
      const angle = -reach * 0.175 * stride * amount - bend * 0.46;
      leg.hip.rotation.x = angle;
      leg.knee.rotation.x = bend;
      leg.foot.rotation.x = -angle - bend + lift * amount * 0.12;
      leg.hip.position.y = 0.86 + lift * amount * 0.115 - amount * 0.012 * reach * reach;
    }
    body.position.y = 1.05 + 0.013 * Math.sin(t * 1.9) + amount * 0.028 * Math.sin(a * 2 - 0.6);
    body.position.x = amount * 0.046 * Math.sin(a);
    body.rotation.z = -amount * 0.051 * Math.sin(a);
    body.rotation.x = 0.019 * amount * Math.cos(a * 2) + drink * 0.075;
    head.rotation.x = 0.027 * Math.sin(t * 1.6) + amount * 0.051 * Math.sin(a * 2 - 0.4) + drink * 0.225;
    head.rotation.y = 0.047 * Math.sin(t * 0.96) + amount * 0.047 * Math.sin(a);
    head.position.y = 0.39 - drink * 0.145;
    for (const { ear, s } of ears) {
      ear.rotation.y =
        s *
        (0.19 +
          0.114 * (d.earFlap ?? 1) * Math.sin(t * 2.3 + s * 0.22) +
          amount * 0.09 * Math.cos(a * 2));
      ear.rotation.z = s * (0.04 + 0.035 * Math.sin(t * 1.7) + amount * 0.051 * Math.sin(a * 2));
    }
    const blink = Math.pow(Math.max(0, Math.cos(t * 1.49)), 100);
    for (const e of eyes) e.scale.y = 1 - 0.94 * blink;
    for (let i = 0; i < trunk.length; i++) {
      const j = trunk[i];
      const curl = i < 3 ? -0.105 : i < 5 ? 0.03 : -0.397;
      j.rotation.x =
        curl * (1 - drink) +
        (i === 0 ? -0.42 : i < 5 ? -0.015 : 0.065) * drink +
        0.021 * Math.sin(t * 2.2 - i * 0.41);
      j.rotation.z =
        (1 - drink) *
        ((d.trunkSwing ?? 1) * 0.035 * Math.sin(t * 1.82 - i * 0.29) +
          amount * 0.044 * Math.sin(a - i * 0.23));
    }
    tail.rotation.z = 0.28 * Math.sin(t * 2.1) + amount * 0.23 * Math.sin(a);
  },
};
