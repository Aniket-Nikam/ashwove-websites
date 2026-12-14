// Each group starts on an IDR and contains no B-frames. Read the six
// samples together so changing direction doesn't initiate a video seek.
import index from "./samples.json";
export const count = index.samples.length;
export const fps = 24;
const group = 6;
export function project(
  canvas: HTMLCanvasElement,
  present: (n: number) => void,
  failed: () => void,
) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const abort = new AbortController();
  const cache = new Map<number, VideoFrame>();
  let wanted = 0,
    shown = -1,
    disposed = false,
    working = false,
    decoder: VideoDecoder | undefined;
  let data: ArrayBuffer | undefined;
  let video: HTMLVideoElement | undefined;
  function draw(source: CanvasImageSource, n: number) {
    if (disposed || n === shown) return;
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    shown = n;
    present(n);
  }
  function release() {
    if (decoder && decoder.state !== "closed") decoder.close();
    cache.forEach((f) => f.close());
    cache.clear();
  }
  function fallback() {
    if (disposed || video) return;
    release();
    const v = (video = document.createElement("video"));
    v.playsInline = true;
    v.muted = true;
    v.preload = "auto";
    v.onerror = () => {
      if (!disposed) failed();
    };
    v.onloadeddata = () => {
      draw(v, 0);
      seek();
    };
    v.onseeked = () => {
      draw(v, Math.min(count - 1, Math.floor(v.currentTime * fps)));
      seek();
    };
    v.src = "/court.mp4";
  }
  function seek() {
    if (video && video.readyState >= 2 && !video.seeking && wanted !== shown)
      video.currentTime = (wanted + 0.25) / fps;
  }
  async function pump() {
    if (disposed || working || !data || !decoder || video) return;
    working = true;
    try {
      while (!disposed && !video) {
        const base = Math.floor(wanted / group) * group;
        const candidates = [base, base + group, base - group];
        for (const [i, f] of cache) {
          if (i < base - group || i >= base + 2 * group) {
            cache.delete(i);
            f.close();
          }
        }
        const start = candidates.find(
          (i) => i >= 0 && i < count && !cache.has(i),
        );
        if (start === undefined) break;
        for (let i = start; i < start + group; i++) {
          const [offset, length] = index.samples[i];
          decoder.decode(
            new EncodedVideoChunk({
              type: i === start ? "key" : "delta",
              timestamp: i,
              data: new Uint8Array(data, offset, length),
            }),
          );
        }
        await decoder.flush();
        if (!cache.has(start)) throw Error("Incomplete group");
      }
    } catch {
      fallback();
    } finally {
      working = false;
    }
  }
  async function open() {
    if (!window.VideoDecoder) return fallback();
    try {
      const response = await fetch("/court.mp4", { signal: abort.signal });
      if (!response.ok) throw Error();
      data = await response.arrayBuffer();
      if (disposed) return;
      const config = {
        codec: index.codec,
        description: new Uint8Array(index.avc),
        hardwareAcceleration: "prefer-software" as const,
      };
      if (!(await VideoDecoder.isConfigSupported(config)).supported)
        return fallback();
      if (disposed) return;
      decoder = new VideoDecoder({
        output(frame) {
          if (disposed || video) {
            frame.close();
            return;
          }
          cache.set(frame.timestamp, frame);
          if (frame.timestamp === wanted) draw(frame, wanted);
        },
        error: fallback,
      });
      decoder.configure(config);
      pump();
    } catch {
      fallback();
    }
  }
  open();
  return {
    request(n: number) {
      wanted = n;
      if (video) return seek();
      const f = cache.get(n);
      if (f) draw(f, n);
      pump();
    },
    close() {
      disposed = true;
      abort.abort();
      release();
      if (video) {
        video.removeAttribute("src");
        video.load();
      }
    },
  };
}
