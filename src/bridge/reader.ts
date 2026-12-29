import { lite } from "../edition";
import { useSyncExternalStore } from "react";
import { getVoice } from "../engine/storage";
import { profileId } from "../engine/storage";
export type Tone = "light" | "warm" | "calm";
const preference = "genesis-reader-" + profileId;
const channel = new Set<() => void>();
let tone = (localStorage.getItem(preference) || "light") as Tone;
let status = { phase: "idle" as "idle" | "loading" | "playing", text: "", slow: false, tone, focus: "" };
let controller: AbortController | undefined;
let audio: AudioContext | undefined, source: AudioBufferSourceNode | undefined;
const history = new Map<string, AudioBuffer>();
function publish(patch: Partial<typeof status>) {
  status = { ...status, ...patch };
  channel.forEach((fn) => fn());
}
export function useReader() {
  return useSyncExternalStore(
    (cb) => {
      channel.add(cb);
      return () => {
        channel.delete(cb);
      };
    },
    () => status,
  );
}
export function silence() {
  controller?.abort();
  controller = undefined;
  if (source) {
    source.onended = null;
    source.stop();
    source.disconnect();
    source = undefined;
  }
  if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending)
    window.speechSynthesis.cancel();
  publish({ phase: "idle", text: "", slow: false, focus: "" });
}
export function pickVoice(v: Tone) {
  silence();
  tone = v;
  localStorage.setItem(preference, v);
  publish({ tone: v });
}
function lines(input: string) {
  // Start the first complete clause quickly, then prepare later sections while playing it.
  const chunks: string[] = [];
  for (const line of input.split(/(?<=[!?。])\s+|(?<=\.)\s+(?=[A-Z])/)) {
    let str = line.trim();
    while (str.length > 225) {
      const split = str.lastIndexOf(" ", 222);
      const i = split < 80 ? 220 : split;
      chunks.push(str.slice(0, i));
      str = str.slice(i).trim();
    }
    if (str) chunks.push(str);
  }
  return chunks;
}
async function synth(line: string, slow: boolean, ctx: AudioContext, signal: AbortSignal) {
  const id = JSON.stringify([line, tone, slow]);
  const cached = history.get(id);
  if (cached) return cached;
  if (lite) throw Error("轻量版不连接本机服务。");
  const res = await fetch("/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Genesis": "world-v1" },
    body: JSON.stringify({ voice: tone, text: line, slow }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(22000)]),
  });
  if (!res.ok) throw Error("speech service unavailable");
  const buffer = await ctx.decodeAudioData(await res.arrayBuffer());
  if (!buffer.duration || !buffer.getChannelData(0).some((v) => Math.abs(v) > 0.0005))
    throw Error("empty speech");
  if (history.size >= 14) history.delete(history.keys().next().value!);
  history.set(id, buffer);
  return buffer;
}
function play(ctx: AudioContext, buffer: AudioBuffer, signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const node = ctx.createBufferSource();
    source = node;
    node.buffer = buffer;
    node.connect(ctx.destination);
    const end = () => {
      signal.removeEventListener("abort", end);
      node.disconnect();
      if (source === node) source = undefined;
      resolve();
    };
    signal.addEventListener("abort", end, { once: true });
    node.onended = end;
    try {
      node.start();
      publish({ phase: "playing" });
    } catch (err) {
      end();
      reject(err);
    }
  });
}
export async function playOriginal(id: string, problem: (s: string) => void) {
  const stop = status.focus === id && status.phase !== "idle";
  silence();
  if (stop) return;
  const ac = (controller = new AbortController());
  try {
    audio ??= new AudioContext();
    await audio.resume();
    publish({ phase: "loading", focus: id, text: "", slow: false });
    const blob = await getVoice(id);
    if (!blob) throw Error("missing");
    const buffer = await audio.decodeAudioData(await blob.arrayBuffer());
    ac.signal.throwIfAborted();
    publish({ phase: "playing" });
    await play(audio, buffer, ac.signal);
  } catch {
    if (!ac.signal.aborted) problem("原声没有播放成功。");
  } finally {
    if (controller === ac) silence();
  }
}
export async function readAloud(text: string, slow: boolean, problem: (s: string) => void, focus = "") {
  const isActive = status.phase !== "idle" && status.text === text && status.slow === slow;
  silence();
  if (isActive || !text.trim()) return;
  const job = (controller = new AbortController());
  const signal = job.signal;
  publish({ phase: "loading", text, slow, focus });
  try {
    // Resume synchronously in the button handler, before awaiting the first HTTP response.
    if (!audio || audio.state === "closed") audio = new AudioContext();
    const ctx = audio;
    await ctx.resume();
    const chunks = lines(text);
    let pending: Promise<void> | undefined;
    for (const line of chunks) {
      signal.throwIfAborted();
      const buf = await synth(line, slow, ctx, signal);
      if (pending) await pending;
      signal.throwIfAborted();
      pending = play(ctx, buf, signal);
    }
    await pending;
  } catch {
    if (!signal.aborted) problem("本机朗读暂不可用，请检查咕叽岛服务后再试。");
  } finally {
    if (controller === job) silence();
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) silence();
});
window.addEventListener("pagehide", silence);
