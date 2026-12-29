const T = THREE;
const m = new T.MeshStandardMaterial({
  color: p.color,
  roughness: 0.26,
  transparent: true,
  opacity: 0.82,
});
const rings = [],
  drops = [];
for (let i = 0; i < 3; i++) {
  const o = new T.Mesh(new T.TorusGeometry(0.48, 0.018, 7, 48), m);
  root.add(o);
  o.rotation.x = Math.PI / 2;
  rings.push(o);
}
const g = new T.SphereGeometry(1, 10, 7);
for (let i = 0; i < 14; i++) {
  const o = new T.Mesh(g, m);
  root.add(o);
  drops.push(o);
}
return {
  update(t, n, d) {
    m.color.set(d.color);
    rings.forEach((o, i) => {
      const u = (t * 0.83 + i / 3) % 1;
      o.scale.set(0.74 + u * 0.68, 0.85 + u * 0.8, 1 - u * 0.85);
      o.position.y = 0.026 + 0.009 * i;
    });
    drops.forEach((o, i) => {
      const u = (t * 1.65 + i * 0.317) % 1,
        a = i * 2.4,
        r = 0.31 + 0.38 * u,
        b = 0.037 * Math.sin(Math.PI * u);
      o.position.set(
        Math.sin(a) * r,
        0.035 + Math.sin(Math.PI * u) * (0.14 + (0.13 * (i % 3)) / 2) * d.splash,
        Math.cos(a) * r,
      );
      o.scale.set(b, b * 1.55, b);
    });
  },
};
