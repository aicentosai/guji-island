const T = THREE;
const mat = (c, m = 0, r = 0.48) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
const gold = mat(p.color, 0.32, 0.3),
  ivory = mat("#fff9e7", 0.12, 0.32),
  blue = mat("#6777bc", 0.2),
  rose = mat("#f5a7c5", 0.12),
  mint = mat("#adf0e1", 0.12);
const rainbow = ["#ff7788", "#ffad65", "#ffe16a", "#86df9b", "#65dce4", "#799bff", "#bf8ced"].map((c) =>
  mat(c, 0.08, 0.35),
);
const mesh = (g, m, parent = root) => {
  const o = new T.Mesh(g, m);
  parent.add(o);
  return o;
};
const ball = new T.SphereGeometry(1, 12, 8);
const orb = (parent, x, y, z, s, m) => {
  const o = mesh(ball, m, parent);
  o.position.set(x, y, z);
  o.scale.setScalar(s);
  return o;
};
const strips = [],
  stars = [],
  posts = [],
  caps = [];
function strip(x, y, w, h, m, start = 0, end = 1, sag = 0, n = 64) {
  const geo = new T.BoxGeometry(1, 1, 1, 1, 1, n);
  const original = geo.attributes.position.array.slice();
  const o = mesh(geo, m);
  strips.push({ geo, original, x, y, w, h, start, end, sag });
  return o;
}
strip(0, -0.105, 1, 0.17, blue);
for (let i = 0; i < 7; i++) strip((i - 3) / 7, -0.035, 1 / 7 + 0.0001, 0.07, rainbow[i]);
for (const side of [-1, 1]) {
  strip(side * 0.492, -0.012, 0.025, 0.062, ivory);
  strip(side * 0.495, -0.139, 0.028, 0.048, gold);
  strip(side * 0.485, 0.375, 0.026, 0.047, ivory);
  strip(side * 0.485, 0.207, 0.013, 0.022, gold);
  for (let i = 0; i < 8; i++)
    strip(side * 0.495, -0.15, 0.016, 0.028, gold, i / 8, (i + 1) / 8, 0.225, 12);
}
const shape = new T.Shape();
for (let i = 0; i < 10; i++) {
  const a = (i * Math.PI) / 5 + Math.PI / 2,
    r = i % 2 ? 0.049 : 0.103;
  if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
}
shape.closePath();
const starGeo = new T.ExtrudeGeometry(shape, {
  depth: 0.034,
  bevelEnabled: true,
  bevelSize: 0.009,
  bevelThickness: 0.009,
  bevelSegments: 2,
});
starGeo.translate(0, 0, -0.017);
const starMat = mat("#ffe385", 0.19, 0.24);
starMat.emissive.set("#ffae34");
const postGeo = new T.CylinderGeometry(0.039, 0.057, 0.43, 12);
const cuffGeo = new T.CylinderGeometry(0.069, 0.069, 0.046, 16);
for (const side of [-1, 1]) {
  for (let i = 0; i <= 8; i++) {
    const f = i / 8,
      g = new T.Group();
    root.add(g);
    posts.push({ g, side, f });
    mesh(postGeo, i % 2 ? mint : rose, g).position.y = 0.211;
    mesh(cuffGeo, gold, g).position.y = 0.042;
    mesh(cuffGeo, ivory, g).position.y = 0.399;
    orb(g, 0, 0.464, 0, 0.073, gold);
    if (i % 2 === 0) {
      const s = mesh(starGeo, starMat, g);
      s.position.y = 0.588;
      s.rotation.y = side * 0.32;
      stars.push(s);
    }
  }
  for (const f of [0, 1]) {
    const g = new T.Group();
    root.add(g);
    caps.push({ side, f, g });
    for (let j = -1; j <= 1; j++) {
      const o = orb(g, j * 0.088, 0.09, 0, j === 0 ? 0.134 : 0.098, ivory);
      o.scale.y *= 0.79;
    }
  }
}
let old = "";
function layout(d) {
  const L = Math.max(0.1, d.span),
    H = d.rise,
    W = Math.max(0.85, d.width),
    C = d.curve ?? 2.15;
  const key = [L, H, W, C].join(":");
  if (key === old) return;
  old = key;
  function point(u, x, y) {
    const a = Math.atan2(C * Math.PI * Math.cos(Math.PI * u), L);
    return [C * Math.sin(Math.PI * u) + x * Math.cos(a), H * u + y, L * (u - 0.5) - x * Math.sin(a), a];
  }
  for (const q of strips) {
    const pos = q.geo.attributes.position,
      b = q.original;
    for (let j = 0; j < pos.count; j++) {
      const v = b[j * 3 + 2] + 0.5,
        u = q.start + (q.end - q.start) * v;
      const a = point(
        u,
        (q.x + b[j * 3] * q.w) * W,
        q.y + b[j * 3 + 1] * q.h - q.sag * Math.sin(Math.PI * v),
      );
      pos.setXYZ(j, a[0], a[1], a[2]);
    }
    pos.needsUpdate = true;
    q.geo.computeVertexNormals();
    q.geo.computeBoundingSphere();
  }
  for (const q of posts.concat(caps)) {
    const a = point(q.f, q.side * 0.485 * W, 0);
    q.g.position.set(a[0], a[1], a[2]);
    q.g.rotation.y = a[3];
  }
}
layout(p);
return {
  update(t, night, d) {
    layout(d);
    gold.color.set(d.color || p.color);
    starMat.emissiveIntensity = (night ? 0.7 : 0.16) + 0.09 * Math.sin(t * 2);
    for (let i = 0; i < stars.length; i++) {
      stars[i].rotation.z = 0.075 * Math.sin(t * 1.6 + i * 0.9);
      stars[i].scale.setScalar(1 + 0.045 * Math.sin(t * 2 + i));
    }
  },
};
