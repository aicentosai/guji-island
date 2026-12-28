import { type Work, type World, type Trace, type Operation } from "./types";

export function operation(work: Work): Operation | undefined {
  if (work.origin !== "control") return;
  const op = work.ops[0],
    d = op?.data;
  if (op?.op === "place") return op.height == null ? "move" : "height";
  if (op?.op === "mobility") return "lock";
  if (op?.op === "change") {
    if (op.x != null || op.z != null) return "move";
    if (d?.color != null || d?.tint != null) return "paint";
    if (d?.size != null) return "size";
    if (d?.visible != null) return "visibility";
  }
  return "other";
}
// The original ledger stored UI controls and utterances in the same 30 slots.
// Retain existing trace numbers and their causality. Only migrate explicit controls
// and pre-origin entries with strong evidence of a button action.
function legacy(t: Trace): Operation {
  if (/^移动 /.test(t.title)) return "move";
  if (/ · 大小 /.test(t.title)) return "size";
  if (/ · (颜色|染色|色彩) /.test(t.title)) return "paint";
  return "other";
}
export function splitRecords(w: World) {
  const controls = w.archive.filter(
    (a) => a.origin === "control" || (!a.origin && a.request === a.cn && /[\u3400-\u9fff]/.test(a.cn)),
  );
  const remaining = controls.slice();
  for (const t of w.history) {
    if (t.source !== "player") continue;
    const match = remaining.findIndex(
      (a) => a.time === t.time && a.request.startsWith(t.why) && a.answer.startsWith(t.en),
    );
    if (match !== -1) remaining.splice(match, 1);
    if (t.operation) continue;
    if ((t.en === "Done!" && t.title === t.why) || match !== -1) {
      t.operation = legacy(t);
      if (t.operation === "size") {
        const k = t.title.match(/ · 大小 ([0-9.]+)$/);
        if (k && Number.isFinite(+k[1]))
          t.title = t.title.slice(0, k.index) + " · 大小 " + Math.round(+k[1] * 100) + "%";
      }
    }
  }
  // A busy world can outlive the matching event in the 180 most recent traces.
  // Keep those older labels too, without inserting fabricated events into history.
  if (!w.operations) {
    const fallback = remaining.map((a, i): Trace => ({
      source: "player",
      no: -1 - i,
      time: a.time,
      title: a.cn || a.request,
      why: a.request,
      en: a.answer,
      operation: "other",
      actors: [],
      parents: [],
    }));
    w.operations = [...fallback, ...w.history.filter((t) => t.operation)].slice(-90);
  }
  if (controls.length) w.archive = w.archive.filter((a) => !controls.includes(a));
}

// Compact only the displayed list. Each edit is still individually undoable.
export function rows(traces: Trace[]) {
  const out: { entry: Trace; count: number }[] = [];
  for (const t of traces) {
    const last = out.at(-1),
      end = last?.entry;
    if (
      last &&
      end &&
      t.operation &&
      ["size", "paint", "move", "height"].includes(t.operation) &&
      end.operation === t.operation &&
      t.actors[0] &&
      t.actors[0] === end.actors[0] &&
      Math.floor(t.time / 1440) === Math.floor(end.time / 1440) &&
      end.time - t.time <= 60
    )
      last.count++;
    else out.push({ entry: t, count: 1 });
  }
  return out;
}
