import { lite } from "../edition";
export async function record(meter: (n: number) => void, maxSeconds = 120) {
  if (lite) throw Error("轻量版不连接本机服务。");
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: false,
    },
  });
  try {
    const ac = new AudioContext({ sampleRate: 16000 });
    await ac.resume();
    const src = ac.createMediaStreamSource(stream),
      recorder = ac.createScriptProcessor(2048, 1, 1);
    const chunks: Int16Array[] = [];
    let peak = 0,
      samples = 0;
    recorder.onaudioprocess = (e) => {
      if (samples >= 16000 * maxSeconds) return;
      const pcm = e.inputBuffer.getChannelData(0).subarray(0, 16000 * maxSeconds - samples);
      samples += pcm.length;
      const chunk = new Int16Array(pcm.length);
      let sq = 0;
      for (let i = 0; i < pcm.length; i++) {
        sq += pcm[i] ** 2;
        chunk[i] = Math.min(1, Math.max(-1, pcm[i])) * 32767;
      }
      const rms = Math.sqrt(sq / pcm.length);
      meter(Math.min(1, rms * 9));
      peak = Math.max(peak, rms);
      chunks.push(chunk);
    };
    src.connect(recorder);
    recorder.connect(ac.destination);
    return () => {
      recorder.disconnect();
      src.disconnect();
      void ac.close();
      for (const t of stream.getTracks()) t.stop();
      meter(0);
      return {
        peak,
        audio: btoa(chunks.map((c) => String.fromCharCode(...new Uint8Array(c.buffer))).join("")),
      };
    };
  } catch (e) {
    stream.getTracks().forEach((t) => t.stop());
    throw e;
  }
}
