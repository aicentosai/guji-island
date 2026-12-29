const T = THREE;
const velvet = new T.MeshStandardMaterial({ color: p.color, roughness: 0.65 });
const gold = new T.MeshStandardMaterial({ color: "#f5bb47", metalness: 0.32, roughness: 0.36 });
const bright = new T.MeshStandardMaterial({
  color: p.starColor,
  emissive: p.starColor,
  emissiveIntensity: 0.6,
  roughness: 0.35,
});
const pearl = new T.MeshStandardMaterial({
  color: "#fff0af",
  emissive: "#ffd785",
  emissiveIntensity: 0.38,
});
function mesh(g, m, x, y, z) {
  const o = new T.Mesh(g, m);
  root.add(o);
  o.position.set(x, y, z);
  return o;
}
for (const s of [-1, 1]) {
  const x = s * 0.435;
  mesh(new T.RoundedBoxGeometry(0.73, 0.105, 0.89, 4, 0.05), gold, x, 0, 0.12);
  mesh(new T.RoundedBoxGeometry(0.69, 0.15, 0.85, 5, 0.07), velvet, x, 0.065, 0.12);
  for (const z of [-0.23, 0.47]) {
    const o = mesh(new T.SphereGeometry(1, 16, 10), gold, x, 0.135, z);
    o.scale.set(0.315, 0.054, 0.055);
  }
  for (let j = 0; j < 5; j++) {
    const o = mesh(new T.SphereGeometry(0.026, 10, 8), pearl, s * 0.775, 0.076, -0.2 + j * 0.16);
  }
}
const shape = new T.Shape();
for (let j = 0; j < 10; j++) {
  const a = Math.PI / 2 + (j * Math.PI) / 5,
    r = j % 2 ? 0.46 : 1;
  if (!j) shape.moveTo(r * Math.cos(a), r * Math.sin(a));
  else shape.lineTo(r * Math.cos(a), r * Math.sin(a));
}
shape.closePath();
const star = new T.ExtrudeGeometry(shape, {
  depth: 0.2,
  bevelEnabled: true,
  bevelSegments: 3,
  bevelThickness: 0.075,
  bevelSize: 0.065,
  steps: 1,
});
star.center();
for (const s of [-1, 1]) {
  const o = mesh(star, bright, s * 0.435, 0.082, 0.57);
  o.scale.setScalar(0.105);
}
const trail = [];
for (let i = 0; i < 26; i++) {
  const o = mesh(star, i % 4 ? bright : pearl, 0, 0, 0);
  trail.push({ o, f: (i * 0.618034) % 1, s: i % 2 ? 1 : -1, r: 0.068 + 0.026 * (i % 4), a: i * 2.399 });
}
let last = 0,
  phase = 0;
return {
  update(t, night, d) {
    velvet.color.set(d.color);
    bright.color.set(d.starColor);
    bright.emissive.set(d.starColor);
    phase += Math.min(0.1, Math.max(0, t - last)) * 0.38 * (d.fallRate ?? 1);
    last = t;
    for (const { o, f, s, r, a } of trail) {
      const u = (phase + f) % 1;
      o.position.set(
        s * (0.53 + 0.65 * u) + Math.sin(a + u * 5) * u * 0.53,
        0.12 + 0.24 * Math.sin(u * Math.PI) - 3.95 * u * u,
        -0.28 - 2.7 * u + 0.21 * Math.cos(a),
      );
      o.rotation.set(0.3 * Math.sin(t + a), t * 1.7 + a, a + u * 5);
      o.scale.setScalar(r * Math.min(1, u * 9, (1 - u) * 6) * (1 + 0.16 * Math.sin(t * 6 + a)));
    }
  },
};
