// Compact ISO-BMFF writer for our two constant-rate, synchronised, non-reordered
// WebCodecs streams. One chunk per track, with the movie header before media.
export type Track = {
  samples: Uint8Array[];
  config: Uint8Array;
  sync: number[];
  step: number;
  rate: number;
  lead?: number;
};
const zeros = (n: number) => new Uint8Array(n);
const byte = (...n: number[]) => new Uint8Array(n);
const n16 = (n: number) => byte(n >>> 8, n);
const n32 = (n: number) => byte(n >>> 24, n >>> 16, n >>> 8, n);
const text = (s: string) => new TextEncoder().encode(s);
function join(...parts: Uint8Array[]) {
  const b = zeros(parts.reduce((n, a) => n + a.length, 0));
  let i = 0;
  for (const p of parts) {
    b.set(p, i);
    i += p.length;
  }
  return b;
}
const box = (name: string, ...parts: Uint8Array[]) =>
  join(n32(8 + parts.reduce((sum, p) => sum + p.length, 0)), text(name), ...parts);
const full = (name: string, ...parts: Uint8Array[]) => box(name, zeros(4), ...parts);
const matrix = join(n32(65536), zeros(12), n32(65536), zeros(12), n32(0x40000000));
const tag = (id: number, p: Uint8Array) => join(byte(id, p.length), p);
const audioSpec = (track: Track) => {
  const config = tag(5, track.config);
  const stream = tag(4, join(byte(0x40, 0x15, 0, 6, 0), n32(192000), n32(128000), config));
  const codec = tag(3, join(n16(2), byte(0), stream, tag(6, byte(2))));
  return box(
    "mp4a",
    zeros(6),
    n16(1),
    zeros(8),
    n16(1),
    n16(16),
    zeros(4),
    n32(track.rate * 65536),
    full("esds", codec),
  );
};
const videoSpec = (track: Track, w: number, h: number) =>
  box(
    "avc1",
    zeros(6),
    n16(1),
    zeros(16),
    n16(w),
    n16(h),
    n32(72 * 65536),
    n32(72 * 65536),
    zeros(4),
    n16(1),
    zeros(32),
    n16(24),
    n16(65535),
    box("avcC", track.config),
  );
const bytes = (t: Track) => t.samples.reduce((n, a) => n + a.length, 0);
function track(t: Track, offset: number, w: number, h: number, ms: number, video: boolean) {
  const length = t.samples.length;
  const head = box(
    "tkhd",
    n32(7),
    zeros(8),
    n32(video ? 1 : 2),
    zeros(4),
    n32(ms),
    zeros(12),
    n16(video ? 0 : 256),
    zeros(2),
    matrix,
    n32(video ? w * 65536 : 0),
    n32(video ? h * 65536 : 0),
  );
  const data = zeros(4 * length),
    view = new DataView(data.buffer);
  t.samples.forEach((a, i) => view.setUint32(4 * i, a.byteLength));
  const keys = zeros(t.sync.length * 4);
  t.sync.forEach((k, i) => new DataView(keys.buffer).setUint32(i * 4, k));
  const tables = box(
    "stbl",
    full("stsd", n32(1), video ? videoSpec(t, w, h) : audioSpec(t)),
    full("stts", n32(1), n32(length), n32(t.step)),
    full("stsc", n32(1), n32(1), n32(length), n32(1)),
    full("stsz", n32(0), n32(length), data),
    full("stco", n32(1), n32(offset)),
    video ? full("stss", n32(t.sync.length), keys) : zeros(0),
  );
  const media = box(
    "mdia",
    full("mdhd", zeros(8), n32(t.rate), n32(length * t.step), n16(0x55c4), zeros(2)),
    full(
      "hdlr",
      zeros(4),
      text(video ? "vide" : "soun"),
      zeros(12),
      text(video ? "Guji Island Video" : "Guji Island Sound"),
      byte(0),
    ),
    box(
      "minf",
      video ? box("vmhd", n32(1), zeros(8)) : full("smhd", zeros(4)),
      box("dinf", full("dref", n32(1), box("url ", n32(1)))),
      tables,
    ),
  );
  const edit = video
    ? zeros(0)
    : box("edts", full("elst", n32(1), n32(ms), n32(t.lead ?? 0), n16(1), n16(0)));
  return box("trak", head, edit, media);
}
export function mp4(v: Track, a: Track, w: number, h: number) {
  const title = box("ftyp", text("isom"), n32(512), text("isomiso2avc1mp41"));
  const duration = Math.round((v.samples.length * v.step * 1000) / v.rate);
  const sound = duration;
  const vb = bytes(v),
    ab = bytes(a);
  if (!v.config.length || !a.config.length || !vb || !ab || v.sync[0] !== 1 || vb + ab > 4e9)
    throw Error("没有得到完整的音视频轨道。");
  const head = full(
    "mvhd",
    zeros(8),
    n32(1000),
    n32(Math.max(duration, sound)),
    n32(65536),
    n16(256),
    zeros(10),
    matrix,
    zeros(24),
    n32(3),
  );
  const moov = (base: number) =>
    box("moov", head, track(v, base, w, h, duration, true), track(a, base + vb, w, h, sound, false));
  const movie = moov(title.length + moov(0).length + 8);
  return new Blob(
    [title, movie, n32(vb + ab + 8), text("mdat"), ...v.samples, ...a.samples] as BlobPart[],
    { type: "video/mp4" },
  );
}
