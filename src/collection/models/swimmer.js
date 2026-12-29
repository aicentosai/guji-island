const T = THREE;
const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.65 });
const skin = mat("#e9a879"),
  cap = mat(p.color),
  suit = mat("#209fab"),
  trim = mat("#ffdc72"),
  dark = mat("#392e40"),
  white = mat("#fffdf4"),
  glass = mat("#89e3eb"),
  pink = mat("#ed8d83"),
  foam = mat("#d5faff");
const geo = new T.SphereGeometry(1, 18, 12);
function group(a, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  a.add(g);
  g.position.set(x, y, z);
  return g;
}
function ball(a, m, x, y, z, u, v, w) {
  const o = new T.Mesh(geo, m);
  a.add(o);
  o.position.set(x, y, z);
  o.scale.set(u, v, w);
  return o;
}
function ring(a, m, x, y, z, r, b) {
  const o = new T.Mesh(new T.TorusGeometry(r, b, 8, 32), m);
  a.add(o);
  o.position.set(x, y, z);
  return o;
}
const torso = group(root, 0, 0.84, 0),
  head = group(torso, 0, 0.55, 0);
ball(torso, suit, 0, 0.105, 0, 0.245, 0.385, 0.174);
ball(torso, suit, 0, -0.132, 0, 0.222, 0.188, 0.162);
ball(torso, trim, 0, 0.04, 0, 0.245, 0.048, 0.177);
ball(torso, skin, 0, 0.405, 0, 0.113, 0.157, 0.108);
ball(head, skin, 0, 0.062, 0.012, 0.284, 0.322, 0.267);
ball(head, cap, 0, 0.202, -0.012, 0.299, 0.227, 0.284);
ball(head, cap, 0, 0.123, -0.111, 0.295, 0.238, 0.194);
ball(head, trim, 0, 0.209, 0.235, 0.081, 0.037, 0.034);
const eyes = [],
  arms = [],
  legs = [],
  drops = [];
for (const s of [-1, 1]) {
  ball(head, skin, s * 0.273, 0.045, 0, 0.057, 0.082, 0.049);
  ball(head, pink, s * 0.178, -0.017, 0.218, 0.055, 0.032, 0.017);
  const eye = group(head, s * 0.112, 0.078, 0.251);
  eye.rotation.y = s * 0.25;
  ball(eye, white, 0, 0, 0, 0.093, 0.085, 0.04);
  ball(eye, dark, 0, 0, 0.035, 0.037, 0.054, 0.02);
  ball(eye, white, -0.011, 0.019, 0.054, 0.012, 0.015, 0.006);
  const rim = ring(eye, glass, 0, 0, 0.012, 0.094, 0.014);
  rim.scale.y = 0.92;
  eyes.push(eye);
  ball(head, dark, s * 0.112, 0.181, 0.231, 0.06, 0.012, 0.013).rotation.z = -s * 0.18;
  const arm = group(torso, s * 0.207, 0.3, 0);
  ball(arm, suit, s * 0.03, -0.099, 0, 0.092, 0.148, 0.096);
  ball(arm, skin, s * 0.046, -0.208, 0, 0.071, 0.146, 0.074);
  const elbow = group(arm, s * 0.046, -0.302, 0);
  ball(elbow, skin, 0, -0.12, 0, 0.068, 0.165, 0.068);
  ball(elbow, skin, 0, -0.266, 0.014, 0.074, 0.09, 0.052);
  ball(elbow, skin, -s * 0.05, -0.243, 0.036, 0.033, 0.046, 0.027);
  arms.push({ arm, elbow, s });
  const hip = group(torso, s * 0.112, -0.19, 0);
  ball(hip, suit, 0, -0.145, 0, 0.108, 0.211, 0.114);
  const knee = group(hip, 0, -0.305, 0);
  ball(knee, skin, 0, -0.123, 0, 0.079, 0.171, 0.083);
  const foot = group(knee, 0, -0.28, 0.038);
  ball(foot, skin, 0, 0, 0.026, 0.083, 0.062, 0.137);
  legs.push({ hip, knee, foot, s });
}
ball(head, glass, 0, 0.083, 0.274, 0.036, 0.012, 0.016);
ball(head, skin, 0, 0.008, 0.277, 0.036, 0.035, 0.033);
const mouth = ball(head, dark, 0, -0.091, 0.248, 0.061, 0.017, 0.017);
const tongue = ball(head, pink, 0, -0.112, 0.261, 0.034, 0.016, 0.008);
const wake = group(root);
for (let i = 0; i < 2; i++) {
  const r = ring(wake, foam, 0, 0.014 + i * 0.008, -0.16, 0.44 + i * 0.095, 0.011);
  r.rotation.x = Math.PI / 2;
  r.scale.y = 1.65;
}
for (let i = 0; i < 12; i++) {
  const o = ball(wake, foam, 0, 0, 0, 0.024, 0.039, 0.024);
  drops.push(o);
}
let swim = 1,
  fear = 0,
  phase = 0,
  last = -1;
return {
  update(t, n, d) {
    const dt = last < 0 ? 0 : Math.min(0.1, t - last);
    last = t;
    const k = 1 - Math.exp(-dt * 9);
    swim += ((d.swimming ? 1 : 0) - swim) * k;
    fear += ((d.scared ? 1 : 0) - fear) * k;
    phase += dt * 4.4 * (d.pace ?? 1);
    cap.color.set(d.color);
    const m = d.moving ?? (d.walking ? 1 : 0),
      a = (d.travel ?? 0) * 8;
    torso.position.y =
      0.84 * (1 - swim) +
      swim * (0.035 + 0.033 * Math.sin(phase * 2)) +
      0.025 * m * (1 - swim) * Math.abs(Math.sin(a));
    torso.rotation.x = swim * 1.23;
    torso.rotation.z = swim * 0.095 * Math.sin(phase);
    head.rotation.x = -swim * 1.12 - fear * 0.14;
    head.rotation.y = 0.07 * Math.sin(t * 1.6);
    eyes.forEach(
      (e) =>
        (e.scale.y =
          (1 + 0.26 * fear) * (1 - (1 - fear) * 0.94 * Math.pow(Math.max(0, Math.cos(t * 1.7)), 90))),
    );
    mouth.scale.y = 0.017 + 0.049 * fear;
    mouth.scale.x = 0.061 - 0.017 * fear;
    tongue.visible = fear > 0.3;
    for (const { arm, elbow, s } of arms) {
      const q = phase + (s < 0 ? Math.PI : 0);
      arm.rotation.x = swim * (-1.55 + 1.35 * Math.cos(q)) + (1 - swim) * s * 0.45 * m * Math.cos(a);
      arm.rotation.z = s * (0.13 + swim * (0.68 + 0.48 * Math.sin(q)) + fear * 0.55);
      elbow.rotation.x = -0.17 - swim * (0.53 + 0.36 * Math.sin(q));
    }
    for (const { hip, knee, foot, s } of legs) {
      const q = a + (s < 0 ? Math.PI : 0),
        lift = Math.max(0, Math.sin(q)) * m;
      hip.rotation.x =
        swim * s * 0.31 * Math.sin(phase * 2) + (1 - swim) * (0.42 * m * Math.cos(q) - 0.23 * lift);
      knee.rotation.x = swim * (0.22 + s * 0.16 * Math.cos(phase * 2)) + (1 - swim) * 0.55 * lift;
      hip.position.y = -0.19 + (1 - swim) * (0.055 * lift - 0.024 * m * Math.cos(q) ** 2);
      foot.rotation.x = swim * 0.82 - (1 - swim) * (hip.rotation.x + knee.rotation.x);
    }
    wake.visible = swim > 0.5;
    wake.scale.setScalar(0.97 + 0.045 * Math.sin(phase * 2));
    drops.forEach((o, i) => {
      const u = (phase * 0.34 + i * 0.317) % 1;
      o.position.set(
        (i % 2 ? 1 : -1) * (0.33 + 0.21 * u),
        0.025 + Math.sin(u * Math.PI) * (0.12 + 0.13 * fear),
        0.45 - (i % 6) * 0.22 - 0.23 * u,
      );
      o.scale.setScalar(0.012 + 0.022 * Math.sin(u * Math.PI));
    });
  },
};
