import { boot } from "../bridge/quick";
import { simulate } from "./simulate";
import { message, type Trial } from "./types";

self.onmessage = async ({ data }: MessageEvent<Trial>) => {
  try {
    const facts = simulate(await boot, data, (status) => self.postMessage({ status }));
    self.postMessage({ facts });
  } catch (error) {
    self.postMessage({ error: message(error) });
  }
};
