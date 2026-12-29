const T = THREE;
const mat = (c, m = 0, r = 0.48) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
const gold = mat(p.color, 0.32, 0.3),
  ivory = mat("#fff9e7", 0.12, 0.32),
  blue = mat("#6777bc", 0.2),
  rose = mat("#f5a7c5", 0.12),
  mint = mat("#adf0e1", 0.12);
const colors = ["#ff7788", "#ffad65", "#ffe16a", "#86df9b", "#65dce4", "#799bff", "#bf8ced"];
const rainbow = colors.map((c) => mat(c, 0.08, 0.35));
const deck = new T.Group();
root.add(deck);
const mesh = (g, m, parent = deck) => {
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
const beam = (x, y, z, w, h, l, m) => {
  const o = mesh(new T.BoxGeometry(w, h, l), m);
  o.position.set(x, y, z);
  return o;
};
beam(0, -0.105, 0, 1, 0.17, 1, blue);
for (let i = 0; i < 7; i++) beam((i - 3) / 7, -0.035, 0, 1 / 7 + 0.0001, 0.07, 1, rainbow[i]);
for (const side of [-1, 1]) {
  beam(side * 0.492, -0.012, 0, 0.025, 0.062, 1, ivory);
  beam(side * 0.495, -0.139, 0, 0.028, 0.048, 1, gold);
  beam(side * 0.485, 0.375, 0, 0.026, 0.047, 1, ivory);
  beam(side * 0.485, 0.207, 0, 0.013, 0.022, 1, gold);
}
const stars = [],
  posts = [],
  arches = [];
const starShape = new T.Shape();
for (let i = 0; i < 10; i++) {
  const a = (i * Math.PI) / 5 + Math.PI / 2,
    r = i % 2 ? 0.049 : 0.103;
  const x = Math.cos(a) * r,
    y = Math.sin(a) * r;
  if (!i) starShape.moveTo(x, y);
  else starShape.lineTo(x, y);
}
starShape.closePath();
const starGeo = new T.ExtrudeGeometry(starShape, {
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
    const a = mesh(postGeo, i % 2 ? mint : rose, g);
    a.position.y = 0.211;
    const b = mesh(cuffGeo, gold, g);
    b.position.y = 0.042;
    const c = mesh(cuffGeo, ivory, g);
    c.position.y = 0.399;
    orb(g, 0, 0.464, 0, 0.073, gold);
    if (i % 2 === 0) {
      const s = mesh(starGeo, starMat, g);
      s.position.y = 0.588;
      s.rotation.y = side * 0.32;
      stars.push(s);
    }
  }
  for (let i = 0; i < 8; i++) {
    const pts = [];
    for (let j = 0; j <= 12; j++) {
      const u = j / 12;
      pts.push(new T.Vector3(side * 0.495, -0.15 - 0.225 * Math.sin(Math.PI * u), -0.5 + (i + u) / 8));
    }
    const tube = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.014, 6, false), gold);
    arches.push(tube);
  }
}
const caps = [];
for (const side of [-1, 1])
  for (const f of [0, 1]) {
    const g = new T.Group();
    root.add(g);
    caps.push({ side, f, g });
    for (let j = -1; j <= 1; j++) {
      const o = orb(g, j * 0.088, 0.09, 0, j === 0 ? 0.134 : 0.098, ivory);
      o.scale.y *= 0.79;
    }
  }
let old = "";
function layout(d) {
  const L = Math.max(0.1, d.span),
    H = d.rise,
    W = Math.max(0.85, d.width);
  const key = [L, H, W].join(":");
  if (key === old) return;
  old = key;
  deck.matrixAutoUpdate = false;
  deck.matrix.set(W, 0, 0, 0, 0, 1, H, H / 2, 0, 0, L, 0, 0, 0, 0, 1);
  deck.matrixWorldNeedsUpdate = true;
  for (const q of posts) q.g.position.set(q.side * 0.485 * W, H * q.f, (q.f - 0.5) * L);
  for (const q of caps) q.g.position.set(q.side * 0.49 * W, H * q.f, (q.f - 0.5) * L);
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
