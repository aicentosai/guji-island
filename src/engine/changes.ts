import { checkChange, setMobility, clearPath, place, PositionLocked } from "./position";
import { movable } from "./types";
import { operation } from "./records";
import { make, customObjects, MAX_CUSTOM, spot } from "./library";
import {
  cap,
  type Change,
  type Data,
  type Law,
  type Library,
  one,
  type Role,
  skies,
  type Species,
  trace,
  unique,
  size,
  type Work,
  type World,
} from "./types";
const reserved = new Set([
  "__proto__",
  "prototype",
  "constructor",
  "valueOf",
  "toString",
  "toJSON",
  "hasOwnProperty",
]);
export function key(s: unknown) {
  return (
    typeof s === "string" &&
    /^[A-Za-z][\w-]{0,56}$/.test(s) &&
    !reserved.has(s) &&
    !Object.hasOwn(Object.prototype, s)
  );
}
const roles = ["walker", "wing", "plant", "shelter", "object"];
export function clean(a: unknown, n = 96) {
  return typeof a === "string"
    ? a
        .replace(/[\u0000-\u001f]/g, " ")
        .trim()
        .slice(0, n)
    : "";
}
export function coord(v: unknown) {
  return typeof v === "number" && isFinite(v) && Math.abs(v) <= 18;
}
function safeRole(v: unknown, defaultRole: Role = "object"): Role {
  if (v == null) return defaultRole;
  if (!roles.includes(String(v))) throw Error("无法识别的生态角色");
  return v as Role;
}
export function data(a: unknown): Data {
  if (a == null) return {};
  if (typeof a !== "object" || Array.isArray(a) || Object.keys(a).length > 56)
    throw Error("属性过多，暂时不能保存");
  const d: Data = {};
  for (const [k, v] of Object.entries(a)) {
    if (!key(k)) throw Error("属性名需要调整");
    if (typeof v === "number" && isFinite(v)) d[k] = cap(v, -100000, 100000);
    else if (typeof v === "string") d[k] = clean(v, 110);
    else if (typeof v === "boolean") d[k] = v;
    else throw Error("不支持的属性值 " + k);
  }
  const limits: Record<string, number[]> = {
    size: [0.08, 5],
    growth: [0.04, 1],
    hunger: [0, 100],
    joy: [0, 100],
    energy: [0, 100],
    fruit: [0, 99],
    speed: [0, 1],
    y: [-1, 9],
    altitude: [-1, 14],
    yaw: [-100, 100],
    glow: [0, 6],
    opacity: [0, 1],
    nectar: [0, 1],
    spin: [-15, 15],
    ripe: [0, 200],
    seeds: [0, 200],
    pollen: [0, 200],
  };
  for (const [k, [a, b]] of Object.entries(limits)) {
    if (d[k] === undefined) continue;
    if (!isFinite(+d[k])) throw Error(k + " 需要数值");
    d[k] = cap(+d[k], a, b);
  }
  for (const k of ["color", "tint"])
    if (d[k] != null && !/^#[0-9a-f]{6}$/i.test(String(d[k]))) throw Error("请使用六位颜色值");
  return d;
}
export function climate(d: Data) {
  const r: Data = {};
  if (d.weather !== undefined) {
    if (!Object.hasOwn(skies, String(d.weather))) throw Error("无法识别这种天气");
    r.weather = d.weather;
  }
  if (d.wind != null && isFinite(+d.wind)) r.wind = cap(+d.wind, 0, 4);
  if (d.temperature != null && isFinite(+d.temperature)) r.temperature = cap(+d.temperature, -90, 90);
  return r;
}
export function validateSpecies(s: Species, lib: Library): Species {
  if (!key(s.kind) || lib[s.kind])
    throw Error("这个造型未能安全保存。请选择要修改的对象，或给新物种起一个不同的名字。");
  if (s.family != null && (!key(s.family) || s.family === "guji")) throw Error("造型没有可用的原型。");
  if (!s.source || typeof s.source !== "string" || s.source.length > 65000)
    throw Error("缺少造型，或造型太复杂");
  if (!clean(s.title) || !clean(s.en)) throw Error("新物种需要名称");
  return {
    kind: s.kind,
    family: s.family,
    en: clean(s.en, 40),
    title: clean(s.title, 26),
    role: safeRole(s.role),
    height: cap(+s.height || 1, 0.1, 6),
    radius: cap(+s.radius || 0.46, 0.08, 3),
    tags: Array.isArray(s.tags) ? s.tags.slice(0, 24).map((a) => clean(a, 34)) : [],
    defaults: data(s.defaults),
    source: s.source,
    desc: clean(s.desc, 720),
  };
}
export function inspectWork(work: Work, lib: Library) {
  if (
    ![work.ops, work.laws, work.species].every(Array.isArray) ||
    work.ops.length > 60 ||
    work.laws.length > 9 ||
    work.species.length > 6
  )
    throw Error("这次创作太大了，请分几次说。");
  const trial = { ...lib };
  for (const s of work.species) trial[s.kind] = validateSpecies(s, trial);
  for (const law of work.laws) {
    if (
      !key(law.id) ||
      !clean(law.title) ||
      !clean(law.en) ||
      typeof law.code !== "string" ||
      !law.code.trim() ||
      law.code.length > 18000
    )
      throw Error("法则不完整，需要重新描述。");
  }
  return trial;
}
function changeWorld(w: World, d: Data) {
  const p = climate(d);
  Object.assign(w.env, p);
  if (d.weather !== undefined)
    w.env.weatherUntil = w.minute + cap(Math.round(+d.duration || 380), 1, 100000);
  if (d.hour != null && Number.isFinite(+d.hour)) {
    const t = cap(Math.floor(+d.hour * 60), 0, 1439);
    const diff = (1440 + t - (w.minute % 1440)) % 1440;
    w.minute += diff;
    // Setting the clock skips time without simulating it; preserve all countdowns.
    w.env.weatherUntil += diff;
    for (const e of w.entities) e.until += diff;
  }
}
export function applyOp(w: World, lib: Library, op: Change) {
  const d = data(op.data);
  if ((op.x != null && !coord(op.x)) || (op.z != null && !coord(op.z)))
    throw Error("目标点超出沙盘范围。");
  if (op.op === "create") {
    const s = key(op.kind) && lib[op.kind!];
    if (!s || s.kind === "guji") throw Error("没有找到这个物种 " + clean(op.kind));
    const count = op.count ?? 1;
    if (!Number.isInteger(count) || count > 24 || count < 1)
      throw Error("一次可以创造 1 到 24 个同类。");
    const ids: string[] = [];
    for (let i = 0; i < count; i++) {
      const id = op.id ? (i === 0 ? op.id : op.id + "_" + (i + 1)) : unique(w, "e");
      if (!key(id) || one(w, id)) throw Error("无法区分同名对象，已保留原来的世界。请换个名字再试。");
      const pos = op.x != null && op.z != null ? { x: op.x, z: op.z } : undefined;
      const p = pos && i === 0 ? pos : spot(w, lib, s.radius, pos, s.kind === "isle");
      const item = make(w, s, p.x, p.z, {
        id,
        name: clean(op.name, 42) ? clean(op.name, 42) + (i ? " " + (i + 1) : "") : undefined,
        role: safeRole(op.role, s.role),
        data: d,
      });
      if (op.movable === false || item.data.movable === false) setMobility(w, item, false);
      delete item.data.movable;
      ids.push(id);
    }
    return ids;
  }
  if (op.op === "signal") {
    const law = w.laws.find((l) => l.id === op.id && l.on);
    if (!law || !law.cues?.includes(op.name || "")) throw Error("口令对应的法则未启用。");
    law.signal = { time: w.minute, words: op.name! };
    return [];
  }
  if (op.op === "env") {
    changeWorld(w, d);
    return [];
  }
  if (op.op === "enable" || op.op === "forget") {
    const law = w.laws.find((l) => l.id === op.id);
    if (!law) {
      if (op.id && Object.hasOwn(w.traits, op.id) && op.op === "enable") {
        w.traits[op.id] = !!op.on;
        return [];
      }
      throw Error("这条法则已经改变，请重新选择。");
    }
    if (op.op === "forget") w.laws = w.laws.filter((l) => l !== law);
    else {
      law.on = !!op.on;
      law.warning = undefined;
      law.active = [];
    }
    return [];
  }
  const e = one(w, op.id);
  if (!e) throw Error("这个实体已经不在当前世界里了。");
  checkChange(e, op, d);
  delete d.movable;
  switch (op.op) {
    case "mobility":
      setMobility(w, e, op.movable!);
      break;
    case "place":
      place(w, e, op);
      break;
    case "revise": {
      const revision = key(op.kind) ? lib[op.kind!] : undefined;
      if (e.id === "guji" || !revision?.source || revision.family !== e.kind)
        throw Error("不能把这个造型应用到所选对象。");
      e.visual = revision.kind;
      e.data = { ...revision.defaults, ...e.data };
      break;
    }
    case "touch":
      e.touched = w.minute;
      e.until = w.minute + 14;
      e.action = "jump";
      e.dest = undefined;
      e.focus = undefined;
      break;
    case "move":
      if (op.x == null || op.z == null) throw Error("缺少目的地");
      e.route = undefined;
      e.dest = { x: op.x, z: op.z };
      e.action = "moving";
      e.focus = undefined;
      e.until = w.minute + 1400;
      break;
    case "change":
      if (op.name) e.name = clean(op.name, 42) || e.name;
      if (op.role && e.id !== "guji") {
        e.role = safeRole(op.role);
        e.data = {
          energy: 85,
          hunger: 40,
          growth: 1,
          fruit: 0,
          nectar: 0.4,
          ...e.data,
        };
      }
      if (op.x != null || op.z != null) {
        e.x = op.x ?? e.x;
        e.z = op.z ?? e.z;
        clearPath(e, w.minute);
      }
      if (d.yaw !== undefined) {
        e.facing = 0;
        e.oriented = false;
      }
      Object.assign(e.data, d);
      if (Object.keys(e.data).length > 80) throw Error("实体属性太多");
      break;
    case "remove":
      if (e.id === "guji") throw Error("咕叽是这个世界的居民，不能移除。");
      w.entities = w.entities.filter((q) => q !== e);
      for (const q of w.entities)
        if (q.focus === e.id) {
          q.focus = undefined;
          q.dest = undefined;
          q.until = w.minute;
        }
      break;
    default:
      throw Error("未能读懂这个改动。");
  }
  return [e.id];
}
// Move rooted objects with the land underneath them, unless the same request
// gives an object its own destination. Positions in explicit edits are absolute.
function carryOccupants(w: World, ops: Change[]) {
  const moved: string[] = [];
  const explicit = new Set(
    ops
      .filter((op) => op.op === "move" || op.op === "remove" || op.x != null || op.z != null)
      .map((op) => op.id),
  );
  const terrain = w.entities.filter((e) => e.kind === "isle");
  const before = w.entities.map((e) => ({ x: e.x, z: e.z, e }));
  for (const op of ops) {
    if (op.op !== "change" && op.op !== "place") continue;
    const land = terrain.find((e) => e.id === op.id);
    if (!land || (op.x == null && op.z == null && op.data?.size == null)) continue;
    if (!movable(land) && (op.x != null || op.z != null)) throw new PositionLocked(land);
    const r = size(land),
      next = cap(Number(op.data?.size ?? r), 0.08, 5);
    const nx = op.x ?? land.x,
      nz = op.z ?? land.z;
    const inside = (x: number, z: number) => Math.hypot(x - land.x, z - land.z) <= 1.78 * r;
    const shift = (q: { x: number; z: number }) => {
      const x = nx + ((q.x - land.x) * next) / r,
        z = nz + ((q.z - land.z) * next) / r;
      if (!coord(x) || !coord(z)) throw Error("移动后的居民会超出世界边界，请把目标调近一点。");
      q.x = x;
      q.z = z;
    };
    for (const { e, x, z } of before) {
      if (
        !movable(e) ||
        e.kind === "isle" ||
        moved.includes(e.id) ||
        explicit.has(e.id) ||
        !inside(x, z)
      )
        continue;
      shift(e);
      moved.push(e.id);
      if (e.dest && inside(e.dest.x, e.dest.z)) shift(e.dest);
      e.route = undefined;
      e.finish = undefined;
    }
  }
  return moved;
}
export function previewPlace(w: World, lib: Library, op: Change) {
  const view = { ...w, entities: structuredClone(w.entities) };
  carryOccupants(view, [op]);
  applyOp(view, lib, op);
  return view;
}
export function edit(w: World, lib: Library, work: Work, request: string) {
  if (work.origin !== "control" && work.ops.some((o) => o.op === "mobility" || o.op === "place"))
    throw Error("请在造物详情里调整位置锁。");
  const moved = carryOccupants(w, work.ops);
  const ids = [...new Set([...work.ops.flatMap((op) => applyOp(w, lib, op)), ...moved])];
  if (customObjects(w).length > MAX_CUSTOM)
    throw Error(
      "内置和自创造物合计最多 " +
        MAX_CUSTOM +
        " 件，请在「万物」里移除旧的内置或自创造物。隐藏仍占名额。",
    );
  for (const item of work.laws) {
    if (Object.hasOwn(w.traits, item.id)) throw Error("基础生态法则请用开关调整。");
    const prev = w.laws.findIndex((l) => l.id === item.id);
    const fresh: Law = {
      title: clean(item.title, 58),
      en: clean(item.en, 510),
      id: item.id,
      code: item.code,
      cues: Array.isArray(item.cues)
        ? item.cues.filter((s) => typeof s === "string" && s.trim() && s.length < 110).slice(0, 12)
        : [],
      request: clean(request, 640),
      created: w.minute,
      count: 0,
      on: work.keepPaused !== item.id,
      active: [],
      affected: [],
      memory: {},
    };
    if (prev < 0) w.laws.push(fresh);
    else w.laws[prev] = fresh;
  }
  if (w.laws.length > 32) throw Error("当前世界的法则已达 32 条。");
  if (work.laws.length || work.ops.some((o) => o.op === "forget" || o.op === "enable")) {
    w.envFx = {};
    w.entities.forEach((e) => (e.fx = {}));
    // Preserve unrelated overlays when disabling one rule with the clock stopped.
    for (const law of w.laws)
      if (law.on)
        for (const layer of law.layers || []) {
          if (layer.id) {
            const e = one(w, layer.id);
            if (e) Object.assign(e.fx, layer.values);
          } else Object.assign(w.envFx, layer.values);
        }
  }
  if (work.ops.length || work.laws.length) {
    const note = trace(w, {
      title: clean(work.cn, 120) || "世界发生了变化",
      en: clean(work.en, 350),
      actors: ids.slice(0, 28),
      why: clean(request, 790),
      source: "player",
      operation: operation(work),
      rule: work.laws[0]?.id,
    });
    if (note.operation) {
      const op = work.ops[0];
      if (op?.op === "place" && op.x != null && op.z != null)
        note.facts = ["坐标 " + op.x.toFixed(2) + ", " + op.z.toFixed(2)];
      if (note.operation === "paint" && op?.data)
        note.facts = ["颜色 " + String(op.data.color ?? op.data.tint)];
      (w.operations ??= []).push(note);
      if (w.operations.length > 90) w.operations.shift();
    }
    if (work.ops.some((o) => o.op === "env")) w.envCause = note.no;
  }
  if (work.origin === "control") return ids;
  w.archive.push({
    replyOnly: work.replyOnly,
    coach: work.coach,
    origin: work.origin ?? "control",
    time: w.minute,
    request: clean(request, 12000),
    answer: clean(work.en, 500),
    cn: clean(work.cn, 400),
    via: work.via,
    seconds: work.seconds,
  });
  w.archive = w.archive.slice(-30);
  return ids;
}
