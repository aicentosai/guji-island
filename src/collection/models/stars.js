const shape = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const a = (i * Math.PI) / 5,
    r = i % 2 ? 0.44 : 1;
  const x = Math.sin(a) * r,
    y = Math.cos(a) * r;
  if (!i) shape.moveTo(x, y);
  else shape.lineTo(x, y);
}
shape.closePath();
const geo = new THREE.ExtrudeGeometry(shape, {
  depth: 0.2,
  bevelEnabled: true,
  bevelThickness: 0.07,
  bevelSize: 0.055,
  bevelSegments: 2,
});
geo.center();
const bead = new THREE.SphereGeometry(1, 8, 6);
const gold = new THREE.MeshStandardMaterial({
  color: p.color,
  emissive: "#ffab16",
  emissiveIntensity: 0.75,
  roughness: 0.28,
  metalness: 0.22,
});
const light = new THREE.MeshBasicMaterial({ color: "#fff2a2" });
const pieces = [];
for (let i = 0; i < 68; i++) {
  const tiny = i % 3 === 0;
  const m = new THREE.Mesh(tiny ? bead : geo, i % 4 === 0 ? light : gold);
  root.add(m);
  pieces.push({
    m,
    a: i * 2.39996,
    q: (i * 0.618034) % 1,
    r: 0.48 + 0.85 * (((i * 37) % 67) / 67),
    k: tiny ? 0.022 + (0.014 * (i % 5)) / 4 : 0.063 + (0.058 * (i % 7)) / 6,
    v: 0.46 + (0.19 * (i % 9)) / 8,
  });
}
return {
  update(t, night, d) {
    gold.color.set(d.color);
    gold.emissiveIntensity = night ? 1.15 : 0.72;
    const strength = d.strength ?? 1;
    for (const o of pieces) {
      const u = (t * o.v + o.q) % 1,
        a = o.a + 0.23 * Math.sin(t * 1.7 + o.a);
      const radius = (0.28 + o.r * Math.sqrt(u)) * strength;
      o.m.position.set(
        Math.cos(a) * radius,
        0.2 + 1.05 * Math.sin(u * Math.PI) - 3.05 * u * u,
        Math.sin(a) * radius,
      );
      o.m.rotation.set(0.37 * Math.sin(t * 2 + o.a), t * 2.3 + o.a, t * 1.85 + o.a);
      const k =
        o.k * Math.pow(Math.sin(Math.PI * u), 0.46) * (0.85 + 0.15 * Math.sin(t * 7 + o.a)) * strength;
      o.m.scale.setScalar(k);
    }
  },
};
