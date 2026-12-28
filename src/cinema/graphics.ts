import type { Cadence } from "./sound";
import type { View, timing } from "./path";
import type { Take } from "./memory";
import { ease, range, mix } from "./path";
import { cap } from "../engine/types";
const font = (pixels: number, weight = 760) =>
  weight + " " + pixels + 'px "Avenir Next","Helvetica Neue","PingFang SC",sans-serif';
type C = CanvasRenderingContext2D;
function pill(c: C, x: number, y: number, w: number, h: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function progress(marks: Take["progress"], k: number, seconds: number) {
  if (!marks.length) return k;
  const total = marks.at(-1)![1] || 1;
  let a = 0,
    b = 0;
  for (const [ms, n] of marks) {
    const q = cap(ms / (seconds * 1000), 0, 1);
    if (q >= k) return mix(a, n / total, range(k, b, Math.max(q, b + 0.001))) * 0.65 + 0.35 * k;
    a = n / total;
    b = q;
  }
  return 0.65 + 0.35 * k;
}
function subtitle(c: C, voice: Cadence, at: number, w: number, h: number, min: number) {
  const max = w * 0.84;
  const px = Math.round(min * (w < h ? 0.064 : 0.056));
  c.font = font(px);
  const gap = c.measureText(" ").width;
  const items = voice.words.map((word, i) => ({ word, i, length: c.measureText(word).width }));
  let rows: (typeof items)[] = [[]],
    used = 0;
  for (const token of items) {
    if (used && used + token.length > max) {
      rows.push([]);
      used = 0;
    }
    rows.at(-1)!.push(token);
    used += token.length + gap;
  }
  for (let i = 0; i + 1 < rows.length; i += 2) {
    const l = rows[i],
      r = rows[i + 1];
    const length = (row: typeof items) => row.reduce((a, b) => a + b.length + gap, 0) - gap;
    while (
      l.length > 1 &&
      length(r) + l.at(-1)!.length + gap < max &&
      length(l) - length(r) > l.at(-1)!.length + gap
    ) {
      r.unshift(l.pop()!);
    }
  }
  const active = Math.max(
    0,
    voice.starts.findLastIndex((t) => t <= at + 0.03),
  );
  const row = Math.max(
    0,
    rows.findIndex((r) => r.some((p) => p.i === active)),
  );
  const page = rows.slice(Math.floor(row / 2) * 2, Math.floor(row / 2) * 2 + 2);
  const y = h - (w < h ? 0.168 : 0.1) * h - (page.length - 1) * px * 1.21;
  const fade = c.createLinearGradient(0, y - px * 2.6, 0, h);
  fade.addColorStop(0, "rgba(5,23,33,0)");
  fade.addColorStop(0.56, "rgba(5,23,33,.54)");
  fade.addColorStop(1, "rgba(5,23,33,.74)");
  c.fillStyle = fade;
  c.fillRect(0, y - px * 2.6, w, h - y + px * 2.6);
  c.lineJoin = "round";
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  for (const [j, r] of page.entries()) {
    const total = r.reduce((a, p) => a + p.length, 0) + (r.length - 1) * gap;
    const scale = Math.min(1, max / total);
    c.save();
    c.translate(w / 2, y + j * px * 1.21);
    c.scale(scale, 1);
    let x = -total / 2;
    for (const { word, i, length } of r) {
      c.shadowColor = "#0c253263";
      c.shadowBlur = px * 0.14;
      c.shadowOffsetY = px * 0.05;
      c.strokeStyle = "#15293285";
      c.lineWidth = px * 0.083;
      c.strokeText(word, x, 0);
      c.fillStyle = i === active ? "#ffe083" : "#ffffff";
      c.fillText(word, x, 0);
      x += length + gap;
    }
    c.restore();
  }
}
export function composite(
  c: C,
  scene: HTMLCanvasElement,
  v: View,
  at: number,
  clock: ReturnType<typeof timing>,
  voice: Cadence,
  seconds: number,
  take: Take,
  captions: boolean,
) {
  const w = c.canvas.width,
    h = c.canvas.height,
    s = Math.min(w, h);
  c.drawImage(scene, 0, 0, w, h);
  c.save();
  const edges = c.createRadialGradient(
    0.5 * w,
    0.45 * h,
    s * 0.31,
    0.5 * w,
    0.45 * h,
    Math.hypot(w, h) * 0.53,
  );
  edges.addColorStop(0, "#15253900");
  edges.addColorStop(1, "#13213337");
  c.fillStyle = edges;
  c.fillRect(0, 0, w, h);
  if (captions && v.phase === "speech") {
    c.globalAlpha = 1 - ease(range(at, clock.speech - 0.18, clock.speech));
    subtitle(c, voice, at, w, h, s);
    c.globalAlpha = 1;
  }
  if (v.phase === "build" && seconds > clock.reveal - clock.speech + 0.3) {
    const u = v.execute,
      p = progress(take.progress, u, seconds),
      l = s * 0.44,
      x = (w - l) * 0.5,
      y = h - s * (w < h ? 0.28 : 0.136);
    c.globalAlpha = Math.min(1, 10 * u, 12 * (1 - u));
    pill(c, x, y, l, s * 0.074, s * 0.037, "#10262cd6");
    const scale = Math.max(1, Math.round(seconds / (clock.reveal - clock.speech)));
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.font = font(s * 0.026, 700);
    c.fillStyle = "#fffaf0";
    c.fillText("生成加速  ×" + scale, x + s * 0.027, y + s * 0.038);
    const a = x + l * 0.52,
      b = l * 0.407;
    pill(c, a, y + s * 0.034, b, s * 0.008, s * 0.004, "#ffffff4a");
    pill(c, a, y + s * 0.034, Math.max(1, b * p), s * 0.008, s * 0.004, "#ffdf81");
    c.globalAlpha = 1;
  }
  const light = Math.max(0, 1 - Math.abs(at - clock.reveal) / 0.21);
  if (light) {
    c.fillStyle = "rgba(255,244,210," + light ** 2 * 0.54 + ")";
    c.fillRect(0, 0, w, h);
  }
  c.restore();
}
