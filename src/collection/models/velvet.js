const skin = new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.83 });
const pink = new THREE.MeshStandardMaterial({ color: 0xf3b4bb, roughness: 0.9 });
const cream = new THREE.MeshStandardMaterial({ color: 0xffefd4 });
const ink = new THREE.MeshStandardMaterial({ color: 0x29384e });
const white = new THREE.MeshStandardMaterial({ color: 0xffffff });
const hair = new THREE.MeshStandardMaterial({ color: 0x537b9e });
function ball(parent, m, x, y, z, a, b, c) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m);
  o.position.set(x, y, z);
  o.scale.set(a, b, c);
  parent.add(o);
  return o;
}
function group(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
const body = group(root, 0, 0, 0);
ball(body, skin, 0, 1.02, -0.15, 0.79, 0.76, 0.95);
const head = group(body, 0, 1.46, 0.55);
ball(head, skin, 0, 0, 0, 0.74, 0.72, 0.67);
const ears = [],
  eyes = [],
  legs = [];
for (const s of [-1, 1]) {
  const ear = group(head, s * 0.48, 0.08, -0.09);
  ears.push(ear);
  ball(ear, skin, s * 0.39, 0, 0, 0.59, 0.71, 0.21);
  ball(ear, pink, s * 0.415, 0.015, 0.115, 0.46, 0.565, 0.118);
  ball(ear, skin, s * 0.29, -0.37, 0.015, 0.32, 0.31, 0.165);
  const eye = group(head, s * 0.32, 0.055, 0.59);
  eyes.push(eye);
  ball(eye, ink, 0, 0, 0, 0.077, 0.101, 0.056);
  ball(eye, white, -0.017, 0.034, 0.046, 0.025, 0.028, 0.017);
  ball(head, pink, s * 0.46, -0.105, 0.474, 0.115, 0.065, 0.05);
  const brow = ball(head, hair, s * 0.325, 0.225, 0.544, 0.095, 0.025, 0.026);
  brow.rotation.z = -s * 0.13;
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(s * 0.28, -0.25, 0.47),
    new THREE.Vector3(s * 0.43, -0.55, 0.78),
    new THREE.Vector3(s * 0.45, -0.3, 0.94),
  );
  const tusk = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.052, 10, false), cream);
  head.add(tusk);
  ball(head, cream, s * 0.45, -0.3, 0.94, 0.052, 0.052, 0.052);
  for (const f of [-1, 1]) {
    const leg = group(body, s * 0.43, 0.78, f * 0.49 - 0.12);
    legs.push(leg);
    ball(leg, skin, 0, -0.315, 0, 0.285, 0.465, 0.3);
    ball(leg, skin, 0, -0.59, 0.035, 0.308, 0.19, 0.33);
    for (let j = -1; j <= 1; j++)
      ball(leg, cream, j * 0.125, -0.665, 0.315 - Math.abs(j) * 0.035, 0.064, 0.073, 0.045);
  }
}
const trunk = [];
let joint = group(head, 0, -0.13, 0.55);
for (let i = 0; i < 10; i++) {
  const r = 0.194 - i * 0.0085;
  ball(joint, skin, 0, -0.066, 0.012, r, 0.145, r * 0.95);
  trunk.push(joint);
  joint = group(joint, 0, -0.112, 0);
}
ball(joint, skin, 0, -0.038, 0, 0.143, 0.09, 0.136);
for (const s of [-1, 1]) ball(joint, hair, s * 0.049, -0.115, 0.009, 0.032, 0.014, 0.045);
for (let i = -1; i <= 1; i++) {
  const tuft = ball(head, hair, i * 0.087, 0.681, -0.045, 0.066, 0.132, 0.06);
  tuft.rotation.z = -0.35 - i * 0.18;
}
const tail = group(body, 0, 1.22, -0.98);
const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.029, 0.65, 12), skin);
cord.position.y = -0.3;
tail.add(cord);
ball(tail, hair, 0, -0.65, 0, 0.079, 0.137, 0.076);
return {
  update(t, night, d) {
    skin.color.set(d.color || p.color);
    const a = Math.sin(t * 1.7);
    body.position.y = 0.014 * (1 + a);
    head.rotation.x = 0.034 * Math.sin(t * 1.45);
    head.rotation.z = 0.034 * Math.sin(t * 0.94);
    ears.forEach((e, i) => {
      const s = i ? 1 : -1;
      e.rotation.y = s * (0.23 + 0.18 * Math.sin(t * 2.4 + i * 0.18) * (d.earFlap ?? 1));
      e.rotation.z = s * 0.055 * a;
    });
    const blink = Math.pow(Math.max(0, Math.cos(t * 1.4)), 90);
    eyes.forEach((e) => (e.scale.y = d.action === "sleep" ? 0.08 : 1 - 0.94 * blink));
    trunk.forEach((j, i) => {
      j.rotation.x = -(0.028 + 0.034 * i + 0.034 * Math.sin(t * 1.9 - i * 0.25) * (d.trunkSwing ?? 1));
      j.rotation.z = 0.045 * Math.sin(t * 1.65 - i * 0.24) * (d.trunkSwing ?? 1);
    });
    tail.rotation.z = 0.32 * Math.sin(t * 2.1);
    tail.rotation.x = 0.26;
    legs.forEach(
      (l, i) =>
        (l.rotation.x =
          d.action === "wander" ? 0.13 * Math.sin(t * 4 + (i === 0 || i === 3 ? 0 : Math.PI)) : 0),
    );
  },
};
