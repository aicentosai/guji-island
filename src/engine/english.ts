import type { Coaching, Chunk } from "./types";
export const hasChinese = (s: string) => /[\u3400-\u9fff\uf900-\ufaff]/u.test(s);
export function english(value: unknown, max = 1200) {
  if (typeof value !== "string" || !/[a-z]/i.test(value) || hasChinese(value) || value.length > max)
    return "";
  return value.trim().replace(/\s+/g, " ");
}
export function coaching(value: any): Coaching | undefined {
  const natural = english(value?.natural);
  if (!natural) return;
  const chunks: Chunk[] = [],
    seen = new Set<string>();
  if (Array.isArray(value.chunks)) {
    for (const c of value.chunks) {
      const text = english(c?.text, 80),
        meaning = typeof c?.meaning === "string" ? c.meaning.trim().slice(0, 68) : "";
      if (
        text &&
        meaning &&
        !seen.has(text.toLowerCase()) &&
        natural.toLowerCase().includes(text.toLowerCase())
      ) {
        seen.add(text.toLowerCase());
        chunks.push({ text, meaning });
      }
      if (chunks.length === 4) break;
    }
  }
  return { natural, chunks };
}
