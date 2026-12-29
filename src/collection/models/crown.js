const gold = new THREE.MeshStandardMaterial({ color: p.color, metalness: 0.65, roughness: 0.26 });
const light = new THREE.MeshStandardMaterial({ color: 0xffe891, metalness: 0.48, roughness: 0.22 });
const ruby = new THREE.MeshStandardMaterial({ color: p.jewel, metalness: 0.18, roughness: 0.16 });
function mesh(g, m, x, y, z) {
  const a = new THREE.Mesh(g, m);
  a.position.set(x, y, z);
  root.add(a);
  return a;
}
function rim(r, y, w) {
  const a = mesh(new THREE.TorusGeometry(r, w, 8, 40), light, 0, y, 0);
  a.rotation.x = Math.PI / 2;
}
mesh(new THREE.CylinderGeometry(0.237, 0.215, 0.105, 40, 1, true), gold, 0, 0.075, 0);
rim(0.216, 0.025, 0.018);
rim(0.237, 0.125, 0.014);
const pts = [],
  idx = [];
for (let i = 0; i < 60; i++) {
  const a = (i * Math.PI) / 30,
    h = 0.155 + 0.142 * Math.pow((1 + Math.cos(5 * a)) / 2, 1.6);
  for (const [r, y] of [
    [0.235, 0.12],
    [0.244 + (h - 0.155) * 0.23, h],
    [0.225 + (h - 0.155) * 0.23, h - 0.004],
    [0.216, 0.12],
  ])
    pts.push(r * Math.sin(a), y, r * Math.cos(a));
  const j = i * 4,
    k = ((i + 1) % 60) * 4;
  for (let b = 0; b < 4; b++) {
    const c = (b + 1) % 4;
    idx.push(j + b, k + b, j + c, k + b, k + c, j + c);
  }
}
const g = new THREE.BufferGeometry();
g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
g.setIndex(idx);
g.computeVertexNormals();
mesh(g, gold, 0, 0, 0);
const glints = [];
for (let i = 0; i < 5; i++) {
  const a = (i * Math.PI * 2) / 5,
    s = Math.sin(a),
    c = Math.cos(a);
  mesh(new THREE.SphereGeometry(0.029, 12, 8), light, 0.277 * s, 0.297, 0.277 * c);
  const gem = mesh(new THREE.OctahedronGeometry(0.049, 0), ruby, 0.241 * s, 0.12, 0.241 * c);
  gem.rotation.y = a;
  gem.scale.set(0.8, 1.25, 0.56);
  const spark = mesh(new THREE.SphereGeometry(0.009, 8, 6), light, 0.269 * s, 0.135, 0.269 * c);
  glints.push(spark);
}
return {
  update(t, night, d) {
    gold.color.set(d.color);
    ruby.color.set(d.jewel);
    glints.forEach((a, i) => a.scale.setScalar(0.85 + 0.45 * Math.sin(t * 3 + i * 1.7)));
  },
};
