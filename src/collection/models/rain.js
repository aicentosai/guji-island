const skin = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.78 });
const pink = new THREE.MeshStandardMaterial({ color: p.earColor, roughness: 0.8 });
const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 });
const ink = mat("#233950"),
  cream = mat("#fff4df"),
  blush = mat("#e79eae"),
  dark = mat("#467fa9"),
  white = mat("#ffffff");
const sphere = new THREE.SphereGeometry(1, 24, 18);
function group(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function ball(parent, m, x, y, z, a, b, c) {
  const o = new THREE.Mesh(sphere, m);
  o.position.set(x, y, z);
  o.scale.set(a, b, c);
  parent.add(o);
  return o;
}
const body = group(root, 0, 0.64, -0.07);
ball(body, skin, 0, 0, 0, 0.47, 0.438, 0.57);
const head = group(body, 0, 0.24, 0.43);
ball(head, skin, 0, 0, 0, 0.442, 0.421, 0.374);
const ears = [],
  eyes = [],
  legs = [];
for (const s of [-1, 1]) {
  const ear = group(head, s * 0.3, 0.035, -0.065);
  ears.push({ ear, s });
  const outer = ball(ear, skin, s * 0.245, 0, 0, 0.334, 0.413, 0.119);
  outer.rotation.z = -s * 0.16;
  const inner = ball(ear, pink, s * 0.265, 0.005, 0.053, 0.255, 0.322, 0.084);
  inner.rotation.z = -s * 0.16;
  ball(ear, skin, s * 0.144, -0.242, 0.014, 0.133, 0.142, 0.094);
  const eye = group(head, s * 0.19, 0.045, 0.328);
  eyes.push(eye);
  ball(eye, ink, 0, 0, 0, 0.049, 0.064, 0.032);
  ball(eye, white, -0.012, 0.022, 0.026, 0.015, 0.018, 0.009);
  ball(eye, white, 0.013, -0.015, 0.029, 0.007, 0.007, 0.005);
  const brow = ball(head, dark, s * 0.194, 0.149, 0.308, 0.056, 0.012, 0.013);
  brow.rotation.z = -s * 0.18;
  ball(head, blush, s * 0.273, -0.06, 0.282, 0.069, 0.032, 0.023);
  for (const f of [-1, 1]) {
    const hip = group(root, s * 0.268, 0.49, f * 0.292 - 0.06);
    const thigh = group(hip, 0, 0, 0);
    const knee = group(thigh, 0, -0.205, 0);
    const ankle = group(knee, 0, -0.205, 0);
    const foot = group(ankle, 0, 0, 0);
    const phase = s < 0 ? (f < 0 ? 0 : 0.25) : f < 0 ? 0.5 : 0.75;
    legs.push({ hip, thigh, knee, ankle, foot, s, f, phase });
    ball(thigh, skin, 0, -0.068, 0, 0.153, 0.171, 0.151);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.136, 0.155, 24), skin);
    upper.position.y = -0.119;
    thigh.add(upper);
    ball(knee, skin, 0, 0, 0, 0.14, 0.128, 0.139);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.134, 0.145, 0.177, 24), skin);
    lower.position.y = -0.095;
    knee.add(lower);
    ball(knee, skin, 0, -0.14, 0, 0.144, 0.105, 0.144);
    ball(foot, skin, 0, 0, 0.012, 0.165, 0.116, 0.177);
    for (let j = -1; j <= 1; j++)
      ball(foot, cream, j * 0.069, -0.053, 0.15 - Math.abs(j) * 0.019, 0.035, 0.036, 0.026);
  }
}
const trunk = group(head, 0, -0.068, 0.317);
const joints = [];
let parent = trunk;
for (let i = 0; i < 12; i++) {
  const g = group(parent, 0, i === 0 ? 0 : -0.043, 0);
  const r = 0.116 - i * 0.0047;
  ball(g, skin, 0, -0.023, 0, r, 0.073, r);
  joints.push(g);
  parent = g;
}
const tip = group(parent, 0, -0.054, 0);
ball(tip, skin, 0, 0, 0, 0.077, 0.049, 0.073);
for (const s of [-1, 1]) ball(tip, dark, s * 0.029, -0.042, 0, 0.015, 0.009, 0.023);
const tail = group(body, 0, 0.04, -0.51);
ball(tail, skin, 0, -0.113, -0.025, 0.026, 0.139, 0.026).rotation.x = 0.2;
ball(tail, dark, 0, -0.249, -0.053, 0.049, 0.073, 0.04);
let rain = 0,
  lastT,
  shakeStart = -100,
  wasShaking = false;
return {
  update(t, night, d) {
    const dt = lastT === undefined ? 0 : Math.max(0, Math.min(0.1, t - lastT));
    lastT = t;
    rain += ((d.rainFlap ? 1 : 0) - rain) * (1 - Math.exp(-5 * dt));
    const shaking = !!d.shakeHead && !d.rainFlap;
    if (shaking && !wasShaking) shakeStart = t;
    wasShaking = shaking;
    const q = shaking ? Math.min(1, Math.max(0, (t - shakeStart) / 1.65)) : 1;
    const envelope = Math.min(1, q * 10, (1 - q) * 10);
    const shake = envelope * Math.sin(4 * Math.PI * q);
    const follow = envelope * Math.sin(4 * Math.PI * q - 0.65);
    skin.color.set(d.color || p.color);
    pink.color.set(d.earColor || p.earColor);
    const m = Math.min(1, Math.max(0, d.moving || 0)),
      stride = 0.48;
    const steps = (d.travel || 0) / stride,
      cycle = steps * 2 * Math.PI,
      w = d.wiggle ?? 1;
    const sway = m * Math.sin(cycle - 0.32);
    const bob = 0.012 * m * Math.sin(cycle * 2 - 0.48);
    const breath = 0.009 * Math.sin(t * 2.6);
    body.position.x = 0.031 * sway;
    body.position.y = 0.64 + breath + bob;
    body.rotation.z = -0.052 * sway;
    body.rotation.y = 0.035 * m * Math.cos(cycle);
    body.rotation.x = 0.019 * m * Math.sin(cycle * 2);
    head.rotation.y = 0.09 * Math.sin(t * 1.47) + 0.045 * m * Math.sin(cycle) + 0.53 * shake;
    head.rotation.x = 0.035 * Math.sin(t * 2.15) + 0.025 * m * Math.cos(cycle * 2) + 0.055 * envelope;
    head.rotation.z = 0.022 * sway - 0.105 * shake;
    for (const { hip, thigh, knee, ankle, foot, s, f, phase } of legs) {
      const u = (((steps + phase) % 1) + 1) % 1;
      const stance = 0.7;
      const v = Math.max(0, (u - stance) / (1 - stance));
      const lift = Math.sin(Math.PI * v) ** 2;
      const reach = stride * stance * 0.5;
      const forward = u < stance ? reach - stride * u : -reach + 2 * reach * v * v * (3 - 2 * v);
      const hipY = 0.485 + bob * 0.65 - 0.009 * s * sway + 0.004 * f * m * Math.cos(cycle * 2);
      const hipZ = f * 0.292 - 0.06 - 0.009 * s * m * Math.cos(cycle);
      hip.position.set(s * 0.268 + 0.021 * sway, hipY, hipZ);
      const dy = hipY - 0.116 - 0.108 * m * lift;
      const dz = m * forward + 0.009 * s * m * Math.cos(cycle);
      const dx = -0.021 * sway + s * 0.012 * m * lift;
      const vertical = Math.hypot(dy, dx);
      const length = Math.min(0.4099, Math.hypot(vertical, dz));
      const bend = Math.acos(Math.min(1, length / 0.41));
      const aim = -Math.atan2(dz, vertical);
      hip.rotation.z = Math.atan2(dx, dy);
      thigh.rotation.x = aim + f * bend;
      knee.rotation.x = -2 * f * bend;
      ankle.rotation.x = -(thigh.rotation.x + knee.rotation.x);
      foot.rotation.z = -hip.rotation.z;
      foot.rotation.x = m * 0.22 * lift * Math.sin(2 * Math.PI * v);
    }
    for (const { ear, s } of ears) {
      const normal = 0.21 + 0.17 * Math.sin(t * 3.1 + s * 0.32) + 0.065 * m * Math.sin(cycle);
      const beat = t * 7.2 + s * 0.12 + 0.18 * Math.sin(t * 1.6);
      ear.rotation.y = s * ((1 - rain) * normal + rain * (0.34 + 0.59 * Math.sin(beat))) - 0.22 * follow;
      ear.rotation.z =
        s * (0.07 + 0.049 * Math.sin(t * 2.3) + rain * 0.19 * Math.sin(beat - 0.65)) + 0.075 * follow;
      ear.rotation.x = rain * 0.11 * Math.cos(beat);
    }
    const blink = Math.max(0, Math.cos(t * 1.66)) ** 100;
    for (const e of eyes) e.scale.y = 1 - 0.94 * blink;
    for (let i = 0; i < joints.length; i++) {
      const j = joints[i];
      j.rotation.x =
        (i === 0 ? -0.48 : i < 5 ? 0.095 : -0.225) + w * 0.051 * Math.sin(t * 3.6 - i * 0.37);
      j.rotation.z =
        w * (0.072 * Math.sin(t * 3.15 - i * 0.33) + 0.028 * Math.sin(t * 1.7 + i * 0.16)) -
        0.025 * follow;
    }
    tail.rotation.z = 0.45 * Math.sin(t * 3.4);
  },
};
