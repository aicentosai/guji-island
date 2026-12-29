const ink = new THREE.MeshStandardMaterial({
  color: p.color,
  emissive: "#668abd",
  emissiveIntensity: 0.32,
});
const pearl = new THREE.MeshStandardMaterial({ color: "#fff3cd", roughness: 0.25 });
const marks = [];
for (let i = 0; i < 3; i++) {
  const g = new THREE.Group();
  root.add(g);
  marks.push(g);
  for (const [x, y, w, a] of [
    [0, 0.13, 0.24, 0],
    [0, 0, 0.34, 0.83],
    [0, -0.13, 0.24, 0],
  ]) {
    const m = new THREE.Mesh(new THREE.RoundedBoxGeometry(w, 0.055, 0.055, 2, 0.022), ink);
    m.position.set(x, y, 0);
    m.rotation.z = a;
    g.add(m);
  }
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), pearl);
  b.position.set(-0.21, 0.07, 0);
  g.add(b);
}
return {
  update(t, night, d) {
    ink.color.set(d.color);
    marks.forEach((g, i) => {
      const a = (t * 0.29 + i / 3) % 1;
      g.position.set(0.32 * a + 0.055 * Math.sin(t * 1.7 + i), a * 1.04, 0.05 * Math.cos(t + i));
      g.rotation.z = 0.12 * Math.sin(t * 1.4 + i);
      g.rotation.y = 0.2 * Math.sin(t + i);
      g.scale.setScalar((0.55 + a * 0.55) * Math.sin(Math.PI * a));
    });
  },
};
