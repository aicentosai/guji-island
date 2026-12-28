import { key } from "./changes";
import { hash, type Law, type Library, type Recipe, type Work, type World } from "./types";

// The vault stores code once, with the actual arguments inferred from its quoted
// instance ids. A fresh binding only rewrites those exact identifier literals.
const identifiers = /(['"])([A-Za-z][\w-]{0,56})\1/g;
export function recipe(w: World, l: Law, lib: Library): Recipe {
  const values = [...l.code.matchAll(identifiers)].map((m) => m[2]);
  const slots = w.entities
    .filter((e) => values.includes(e.id) && !lib[e.id])
    .map((e) => ({ id: e.id, kind: e.kind, name: e.name }));
  const needs = [...new Set(values.filter((v) => !!lib[v] && !w.entities.some((e) => e.id === v)))];
  return {
    key: "r" + hash(l.code).toString(36),
    title: l.title,
    en: l.en,
    cues: l.cues,
    slots,
    needs,
    code: l.code,
  };
}
export function reuse(w: World, work: Work, saved: Recipe[]) {
  if (!work.uses?.length) return;
  const present = w.entities.map((e) => ({ id: e.id, kind: e.kind }));
  for (const op of work.ops)
    if (op.op === "create" && op.kind && op.id) {
      present.push({ id: op.id, kind: op.kind });
      for (let i = 1; i < Math.min(24, op.count ?? 1); i++)
        present.push({ id: op.id + "_" + (i + 1), kind: op.kind });
    }
  for (const use of work.uses) {
    const r = saved.find((a) => a.key === use.key);
    if (!r) throw Error("这条法则还没保存，换一种描述再试。");
    const bindings = new Map<string, string>();
    for (const slot of r.slots) {
      const value = use.bind?.[slot.id] || slot.id;
      if (!key(value) || !present.some((e) => e.id === value && e.kind === slot.kind))
        throw Error("需要给法则指定一个对应的 " + slot.name + "。");
      bindings.set(slot.id, value);
    }
    if (new Set(bindings.values()).size < bindings.size) throw Error("同一法则的不同位置需要不同对象。");
    if (!key(use.id) || w.laws.some((l) => l.id === use.id)) throw Error("请给新法则换一个编号。");
    const code = r.code.replace(identifiers, (raw, q, id) =>
      bindings.has(id) ? q + bindings.get(id) + q : raw,
    );
    work.laws.push({
      id: use.id,
      cues: r.cues,
      title: use.title || r.title,
      en: use.en || r.en,
      code,
    });
  }
  work.uses = [];
}
