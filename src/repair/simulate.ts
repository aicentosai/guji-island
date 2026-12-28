import type { QuickJSWASMModule } from "quickjs-emscripten-core";
import { lawVM } from "../bridge/law-vm";
import { advance, jobs } from "../engine/rules";
import { type World, type Sky, type Report, one, skies, sky, clock } from "../engine/types";
import { inspectModels } from "./surfaces";
import { Motion } from "./motion";
import { type Trial, type Update, type Evidence, message } from "./types";

const samples: [number, Sky][] = [
  [0, "rain"],
  [360, "storm"],
  [720, "snow"],
  [1150, "fog"],
  [1260, "clear"],
];
const snapshot = (w: World) =>
  JSON.stringify([sky(w), w.entities.map((e) => [e.id, e.x, e.z, e.action, e.data, e.fx])]);
function activate(w: World, ids: string[]) {
  for (const l of w.laws)
    if (ids.includes(l.id)) {
      l.on = true;
      l.warning = undefined;
    }
}
function clone(w: World) {
  return structuredClone({ ...w, archive: [], history: w.history.slice(-8) });
}

export function simulate(mod: QuickJSWASMModule, trial: Trial, update: Update = () => {}) {
  const facts: Evidence = {
    steps: 0,
    scenes: 0,
    frames: 0,
    fired: [],
    changed: false,
    faults: [],
    notes: [],
    tracks: [],
  };
  const { world, library, rules } = trial;
  if (trial.models.length) {
    update("检查造型和动作");
    inspectModels(mod, trial, facts);
  }
  if (!rules.length || facts.faults.length) return facts;
  const motion = new Motion(mod, trial, facts);
  const vm = lawVM(mod),
    control = lawVM(mod);
  const fired = new Set<string>();
  const affected = new Set<string>();
  const newlyAffected = new Set<string>();
  function tick(w: World, observe = false) {
    const reports = vm.run(jobs(w));
    const target = reports.filter((r) => rules.includes(r.id));
    const minute = w.minute;
    const before = target.flatMap((r) =>
      r.effects
        .filter((q) => q.op === "go")
        .map((q) => {
          const e = one(w, q.id);
          return { q, p: e && { x: e.x, z: e.z } };
        }),
    );
    advance(w, library, reports);
    for (const r of reports) {
      const l = w.laws.find((l) => l.id === r.id);
      if (!l?.warning) continue;
      const detail =
        l.title + " · " + clock(minute) + " · " + skies[sky(w).weather] + " · " + (r.error || l.warning);
      if (rules.includes(r.id)) {
        facts.faults.push(detail);
        return target;
      }
      if (!newlyAffected.has(l.id)) {
        newlyAffected.add(l.id);
        facts.notes.push("副本中另一条法则也出了错 · " + detail);
      }
    }
    for (const r of target) {
      const real = r.effects.some((q) => !["go", "show", "set"].includes(q.op) || !!one(w, q.id));
      if (real) fired.add(r.id);
      if (r.effects.some((e) => e.op === "say" && e.en)) facts.changed = true;
      for (const q of r.effects) if (q.id && one(w, q.id)) affected.add(q.id);
    }
    if (observe) for (const { p, q } of before) if (p) motion.watch(w, p, q);
    return target;
  }
  function contrast(w: World, other: World, reports: Report[]) {
    advance(other, library, control.run(jobs(other)));
    if (reports.some((r) => r.effects.length) && snapshot(w) !== snapshot(other)) facts.changed = true;
  }
  function disabled(w: World) {
    const other = clone(w);
    for (const l of other.laws) if (rules.includes(l.id)) l.on = false;
    return other;
  }
  function probe(w: World) {
    vm.run([]);
    control.run([]);
    activate(w, rules);
    const other = disabled(w);
    const reports = tick(w);
    contrast(w, other, reports);
    facts.scenes++;
  }
  try {
    if (trial.replay) {
      // Replay the exact failing minute and old memory, with just the target code swapped.
      const seed = clone(trial.replay);
      for (const l of seed.laws)
        if (rules.includes(l.id)) {
          const current = world.laws.find((x) => x.id === l.id);
          if (current) l.code = current.code;
        }
      probe(seed);
      if (facts.faults.length) return facts;
    }
    update("复现法则的触发条件");
    probe(clone(world));
    if (facts.faults.length) return facts;
    for (const [time, weather] of samples) {
      const w = clone(world);
      w.minute = Math.floor(w.minute / 1440) * 1440 + time;
      w.envFx = {};
      w.env.weather = weather;
      w.env.weatherUntil = w.minute + 240;
      if (weather === "rain") for (const e of w.entities) e.touched = w.minute;
      for (const l of w.laws)
        if (rules.includes(l.id) && l.cues?.length)
          l.signal = { time: w.minute, words: l.cues[facts.scenes % l.cues.length] };
      probe(w);
      if (facts.faults.length) return facts;
    }
    vm.run([]);
    control.run([]);
    const current = clone(world);
    activate(current, rules);
    const other = disabled(current);
    const active = current.laws.filter((l) => l.on).length;
    // At most two simulated days, with a smaller budget in rule-heavy worlds.
    const end = Math.max(360, Math.min(2880, Math.floor(7200 / Math.max(1, active))));
    for (let i = 0; i < end; i++) {
      if (i % 144 === 0) update("模拟中 · " + i + " / " + end + " 步");
      const reports = tick(current, true);
      facts.steps++;
      if (facts.faults.length) break;
      if (i === 0 || !facts.changed) contrast(current, other, reports);
    }
    motion.finish();
    facts.fired = [...fired];
    for (const id of rules)
      if (!fired.has(id))
        facts.notes.push((world.laws.find((l) => l.id === id)?.title || id) + " 在抽查中没有触发。");
    if (!facts.changed && fired.size) facts.notes.push("启用和关闭法则时，未测到不同的世界状态。");
    if (!facts.faults.length && affected.size) {
      const models = [...affected.keys()]
        .filter((id) => {
          const e = one(current, id);
          return e && library[e.visual || e.kind]?.source && !trial.models.includes(e.id);
        })
        .slice(0, 4);
      if (models.length) {
        const before = facts.faults.length;
        inspectModels(mod, { ...trial, world: current, models, frame: undefined }, facts);
        for (const detail of facts.faults.splice(before))
          facts.notes.push("关联造物也需要检查 · " + detail);
      }
    }
  } catch (err) {
    facts.faults.push("推演到第 " + facts.steps + " 步 · " + message(err));
  } finally {
    motion.close();
    vm.close();
    control.close();
  }
  return facts;
}
