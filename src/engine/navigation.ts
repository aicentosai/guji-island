import { inland } from "./library";
import {
  type Entity,
  type Library,
  type Point,
  type World,
  distance,
  num,
  size,
  visible,
} from "./types";
function blockers(w: World, lib: Library, e: Entity, goal?: Entity) {
  return w.entities
    .filter(
      (o) =>
        o !== e &&
        o !== goal &&
        visible(o) &&
        num(o, "y") < 0.75 &&
        ["plant", "object", "shelter"].includes(o.role) &&
        o.kind !== "isle",
    )
    .map((o) => ({
      x: o.x,
      z: o.z,
      r: Math.min(
        1.85,
        lib[o.visual ?? o.kind].radius * size(o) * (o.role === "plant" ? 0.39 : 0.79) +
          Math.min(0.26, lib[e.visual ?? e.kind].radius * 0.58 * size(e)),
      ),
    }));
}
// Search a small walkable lattice to get past concave obstacles. The last segment
// ends on the nearest reachable point of the interaction circle.
function plan(w: World, start: Point, p: Point, margin: number, circles: (Point & { r: number })[]) {
  const ds = 0.22,
    reach = Math.ceil(Math.max(5.6, Math.abs(start.x) + 0.25, Math.abs(start.z) + 0.25) / ds),
    w2 = reach * 2 + 1;
  const key = (x: number, z: number) => x + reach + (z + reach) * w2;
  const root = key(0, 0),
    parent = new Map<number, number>(),
    cost = new Map<number, number>();
  const open = [{ i: 0, j: 0, score: 0, cost: 0 }],
    point = (x: number, z: number) => ({
      x: start.x + x * ds,
      z: start.z + z * ds,
    });
  const step = new Map<number, Point>(),
    done = new Set<number>();
  cost.set(root, 0);
  let best = root,
    shortest = distance(p, start);
  const directions = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
  const allowed = (q: Point, from: Point) =>
    inland(w, q.x, q.z, 0.15) &&
    !circles.some((o) => distance(o, q) < o.r && distance(o, q) < distance(o, from) - 0.00001);
  for (let loop = 0; open.length && loop < 850; loop++) {
    let low = 0;
    for (let i = 1; i < open.length; i++) if (open[i].score < open[low].score) low = i;
    const a = open.splice(low, 1)[0],
      id = key(a.i, a.j);
    if (done.has(id)) continue;
    done.add(id);
    const from = point(a.i, a.j);
    const d = distance(from, p);
    if (d < shortest) {
      best = id;
      shortest = d;
    }
    if (d <= margin + 0.099) break;
    for (const [dx, dz] of directions) {
      const i = a.i + dx,
        j = a.j + dz;
      if (Math.abs(i) > reach || Math.abs(j) > reach) continue;
      const k = key(i, j);
      if (done.has(k)) continue;
      const g = a.cost + ds * (dx && dz ? Math.SQRT2 : 1);
      if (g >= (cost.get(k) ?? Infinity) - 1e-7) continue;
      const q = point(i, j);
      if (!allowed(q, from)) continue;
      const h = distance(q, p);
      parent.set(k, id);
      cost.set(k, g);
      step.set(k, q);
      open.push({ i, j, score: g + h, cost: g });
    }
  }
  const out: Point[] = [];
  for (let i = best; i !== root; i = parent.get(i)!) out.unshift(step.get(i)!);
  return out;
}
export function waypoint(
  w: World,
  e: Entity,
  lib: Library,
  q: Entity | undefined,
  p: Point,
  margin: number,
) {
  const blocking = blockers(w, lib, e, q);
  if (
    e.route &&
    e.finish &&
    distance(e.finish, p) < 0.65 &&
    e.route.length &&
    w.minute - (e.planned || 0) < 88
  )
    return e.route[0];
  e.route = undefined;
  e.finish = undefined;
  if (
    !blocking.some((c) => {
      const dx = p.x - e.x,
        dz = p.z - e.z;
      const f = Math.max(0, Math.min(1, ((c.x - e.x) * dx + (c.z - e.z) * dz) / (dx * dx + dz * dz)));
      return distance({ x: e.x + f * dx, z: e.z + f * dz }, c) < c.r;
    })
  )
    return p;
  e.route = plan(w, e, p, margin, blocking);
  e.finish = { ...p };
  e.planned = w.minute;
  if (e.route.length === 0) {
    e.route = undefined;
    return;
  }
  return e.route[0];
}
