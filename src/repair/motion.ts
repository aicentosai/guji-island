import type { QuickJSWASMModule } from "quickjs-emscripten-core";
import {
  type World,
  type Effect,
  type Point,
  one,
  distance,
  attr,
  num,
  size,
  heading,
  visible,
} from "../engine/types";
import { elevation } from "../art/terrain";
import { Supports } from "./surfaces";
import type { Trial, Evidence } from "./types";

const xy = (p: Point) => ({ x: p.x, z: p.z });
const to = (a: Point, b: Point) => ({ x: b.x - a.x, z: b.z - a.z });
const dot = (a: Point, b: Point) => a.x * b.x + a.z * b.z;
const fmt = (p: Point) => "(" + p.x.toFixed(2) + ", " + p.z.toFixed(2) + ")";
const round = (n: number) => Math.round(n * 1000) / 1000;
function track(id: string, p: Point) {
  return {
    id,
    first: xy(p),
    last: xy(p),
    dir: { x: 0, z: 0 },
    still: 0,
    lastSample: -1,
    prevStep: 0,
    travel: 0,
    span: 0,
    turns: 0,
    stalled: 0,
    samples: 0,
    gaps: 0,
    worst: 0,
    wrong: 0,
    walking: 0,
    landings: 0,
    contact: 0,
    firstGap: "",
    stuck: "",
    at: "",
  };
}
export class Motion {
  private tracks = new Map<string, ReturnType<typeof track>>();
  private samples = 0;
  private supports: Supports;
  private repeat: boolean;
  private checkingFeet: boolean;
  constructor(
    mod: QuickJSWASMModule,
    trial: Trial,
    private evidence: Evidence,
  ) {
    this.supports = new Supports(mod, trial, evidence);
    this.repeat =
      /\b(back and forth|to and fro|return trips?|round trips?|shuttle|there and back)\b|往返|来回/i.test(
        trial.intent,
      );
    this.checkingFeet = !/\b(fly|flying|float|hover|swim|leap|jump|glide|soar)\w*\b/i.test(trial.intent);
  }
  watch(w: World, p: Point, effect: Effect) {
    const e = one(w, effect.id);
    if (!e || !visible(e)) return;
    const m = this.tracks.get(e.id) ?? track(e.id, p);
    this.tracks.set(e.id, m);
    const d = distance(p, e);
    m.travel += d;
    m.span = Math.max(m.span, distance(m.first, e));
    const target = { x: effect.x!, z: effect.z! };
    if (d < 0.00001 && (distance(p, target) > 0.001 || this.repeat)) {
      m.still++;
      if (m.still > m.stalled) {
        m.stalled = m.still;
        m.stuck = fmt(e) + " → " + fmt(target);
      }
    } else m.still = 0;
    const landing =
      d > 0 &&
      (d + 0.0001 < m.prevStep * 0.95 ||
        (distance(e, target) < 0.0001 && d + 0.0001 < Number(effect.data?.speed)));
    m.prevStep = d;
    if (d < 0.00001) return;
    if (distance(m.last, e) > 0.13) {
      const dir = to(m.last, e);
      if (dot(m.dir, dir) < -0.5 * Math.hypot(dir.x, dir.z) * Math.hypot(m.dir.x, m.dir.z)) m.turns++;
      m.dir = dir;
      m.last = xy(e);
    }
    const a = heading(e);
    if (!Number.isFinite(a)) throw Error("角色朝向无效。");
    if (
      !this.checkingFeet ||
      e.role === "wing" ||
      (attr(e, "walking") === false && !landing) ||
      attr(e, "anchor") ||
      (e.role !== "walker" && e.role !== "companion" && !attr(e, "walking"))
    )
      return;
    m.walking++;
    if (d > 0.001 && dot(to(p, e), { x: Math.sin(a), z: Math.cos(a) }) < 0) m.wrong++;
    if (
      this.samples >= 280 ||
      m.samples >= 190 ||
      (!landing && (m.samples >= 160 || m.travel - m.lastSample < 0.085))
    )
      return;
    this.samples++;
    m.samples++;
    m.lastSample = m.travel;
    const y = num(e, "altitude", elevation(w, e.x, e.z) + num(e, "y"));
    const gap = this.supports.gap(w, e, y);
    if (Number.isFinite(gap)) m.worst = Math.max(m.worst, gap);
    if (gap > Math.min(0.125, Math.max(0.085, 0.12 * size(e)))) {
      if (landing) m.landings++;
      m.gaps++;
      m.firstGap ||= fmt(e) + "，高度 " + y.toFixed(3);
    } else m.contact++;
    m.at = fmt(e);
  }
  finish() {
    for (const m of this.tracks.values()) {
      this.evidence.tracks.push({
        id: m.id,
        turns: m.turns,
        span: round(m.span),
        travel: round(m.travel),
        stalled: m.stalled,
        samples: m.samples,
        gaps: m.gaps,
        worst: round(m.worst),
      });
      if (m.stalled > 45 && (m.span < 0.05 || (this.repeat && m.turns === 0)))
        this.evidence.faults.push(
          m.id + " 连续 " + m.stalled + " 步停在同一位置，当前位置与目标 " + m.stuck,
        );
      else if (this.repeat && m.travel > 0.5 && m.turns === 0)
        this.evidence.notes.push(m.id + " 在抽查时段里还没有折返，最后采样位置 " + m.at);
      if (m.wrong >= 5 && m.wrong > m.walking / 3)
        this.evidence.notes.push(m.id + " 的朝向多次与行进方向相反。");
      if (m.gaps) {
        const msg =
          m.id + " 有 " + m.gaps + "/" + m.samples + " 个步行采样点偏离支撑面，首处在 " + m.firstGap;
        if (m.contact >= 3 && (m.landings >= 2 || (m.gaps >= 3 && m.gaps / m.samples > 0.05)))
          this.evidence.faults.push(msg);
        else this.evidence.notes.push(msg);
      }
    }
  }
  close() {
    this.supports.close();
  }
}
