import { edge } from "./library";
import { cap, type Data, type Entity, type Change, type World, movable, num, size } from "./types";

export const GROUND = 0.57;
export const MAX_LIFT = 9;
export const positionFields = ["x", "z", "y", "altitude", "anchor", "dx", "dy", "dz"];
export class PositionLocked extends Error {
  constructor(e: Entity) {
    super("「" + e.name + "」的位置已锁定。请先在它的详情里解锁。");
  }
}
// Ground and the renderer agree even when a landform itself has been lifted.
export function elevation(w: World, x: number, z: number) {
  const shore = edge(Math.atan2(z, x), w.seed) - Math.hypot(x, z);
  let base =
    w.mode === "blank" || shore > 0.52
      ? GROUND
      : shore <= -0.22
        ? 0
        : shore > 0.28
          ? 0.3 + (shore - 0.28) * 1.125
          : Math.max(0, 0.18 + shore * 0.43);
  for (const e of w.entities)
    if (e.kind === "isle") {
      const s = size(e),
        distance = Math.hypot(e.x - x, e.z - z) / s;
      if (distance >= 1.85) continue;
      const foot = !movable(e) && e.fixedY != null ? e.fixedY : num(e, "altitude", num(e, "y"));
      base = Math.max(base, foot + Math.min(0.55, (1.85 - distance) * 1.35) * s);
    }
  return base;
}
export const floorAt = (w: World, e: Entity, x = e.x, z = e.z) =>
  e.kind === "isle" ? 0 : elevation(w, x, z);
export const worldY = (w: World, e: Entity) =>
  !movable(e) && e.fixedY != null ? e.fixedY : num(e, "altitude", floorAt(w, e) + num(e, "y"));
export function lift(w: World, e: Entity) {
  return Math.round((worldY(w, e) - floorAt(w, e)) * 100) / 100;
}
export function clearPath(e: Entity, now: number) {
  e.dest = undefined;
  e.focus = undefined;
  e.route = undefined;
  e.finish = undefined;
  e.planned = undefined;
  e.action = "idle";
  e.until = now + 30;
}
export function setMobility(w: World, e: Entity, on: boolean) {
  if (typeof on !== "boolean") throw Error("位置锁状态无效。");
  e.fixedY = on ? undefined : worldY(w, e);
  e.movable = on;
  clearPath(e, w.minute);
}
export function checkChange(e: Entity, op: Change, d: Data) {
  if (op.op === "mobility") return;
  if (
    !movable(e) &&
    (op.op === "place" ||
      op.op === "move" ||
      op.x != null ||
      op.z != null ||
      positionFields.some((k) => d[k] !== undefined))
  )
    throw new PositionLocked(e);
}
export function place(w: World, e: Entity, op: Change) {
  if (!movable(e)) throw new PositionLocked(e);
  const raise = op.height != null;
  if ((raise && !Number.isFinite(op.height)) || (!raise && (op.x == null || op.z == null)))
    throw Error("没有找到可以放置的位置。");
  const anchored = e.fx.anchor || e.data.anchor,
    previousY = worldY(w, e);
  if (!raise) {
    e.x = op.x!;
    e.z = op.z!;
  }
  if (anchored) {
    for (const d of [e.data, e.fx]) for (const k of ["anchor", "dx", "dy", "dz"]) delete d[k];
  }
  if (raise || anchored) {
    for (const d of [e.data, e.fx]) {
      delete d.altitude;
      delete d.y;
    }
    e.data.y = cap(raise ? op.height! : previousY - floorAt(w, e), 0, MAX_LIFT);
  }
  clearPath(e, w.minute);
}
