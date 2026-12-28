import { type World, type Library, size, visible, visual } from "../engine/types";

// Find an unobstructed overview for worlds which have grown beyond the initial camera.
// Align the longest static extent with the long side of the viewport on reset only.
export function overview(w: World, lib: Library, aspect: number) {
  const points = w.entities
    .filter((e) => visible(e) && !["companion", "wing", "walker"].includes(e.role))
    .map((e) => ({ x: e.x, z: e.z, r: size(e) * lib[visual(e)].radius }));
  points.unshift({ x: 0, z: 0, r: w.mode === "island" ? 5.5 : 0 });
  let far = 0,
    axis = 0,
    midX = 0,
    midZ = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    for (const b of points.slice(i + 1)) {
      const dx = b.x - a.x,
        dz = b.z - a.z,
        d = Math.hypot(dx, dz);
      const span = d + a.r + b.r;
      if (d < 7 || span <= far) continue;
      far = span;
      axis = Math.atan2(dz, dx);
      midX = (a.x + b.x + (dx / d) * (b.r - a.r)) / 2;
      midZ = (a.z + b.z + (dz / d) * (b.r - a.r)) / 2;
    }
  }
  if (far < 14) return;
  const angle = (aspect < 0.9 ? Math.PI / 2 : 0) - axis;
  return {
    x: midX,
    z: midZ,
    yaw: Math.atan2(Math.sin(angle) * Math.sign(Math.cos(angle)), Math.abs(Math.cos(angle))),
  };
}
