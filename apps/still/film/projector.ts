// Each group starts on an IDR and contains no B-frames. Read the six
// samples together so changing direction doesn't initiate a video seek.
import mainIndex from "./samples.json";
export const count = mainIndex.samples.length;
export const fps = 24;
const group = 6;
export function project(
  canvas: HTMLCanvasElement,
  present: (n: number) => void,
  failed: () => void,
  source = "/court.mp4",
  index = mainIndex,
) {
  const count = index.samples.length;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const abort = new AbortController();
  const cache = new Map<number, VideoFrame>();
  let wanted = 0,
    shown = -1,
    disposed = false,
    working = false,
    decoder: VideoDecoder | undefined;
  const block = 24;
  const parts = new Map<
    number,
    Promise<{ from: number; bytes: ArrayBuffer }>
  >();
  let full: ArrayBuffer | undefined;
  // Contiguous ranges start at keyframes. A server that ignores Range
  // returns a complete file, which is retained once for reverse travel.
  function read(start: number) {
    if (full) return Promise.resolve({ from: 0, bytes: full });
    const first = Math.floor(start / block) * block;
    let task = parts.get(first);
    if (!task) {
      const from = index.samples[first][0];
      const [last, size] = index.samples[first + block - 1];
      task = fetch(source, {
        headers: { Range: "bytes=" + from + "-" + (last + size - 1) },
        signal: abort.signal,
      }).then(async (r) => {
        if (!r.ok) throw Error("Film unavailable");
        const bytes = await r.arrayBuffer();
        if (r.status === 200) {
          full = bytes;
          return { from: 0, bytes };
        }
        if (bytes.byteLength !== last + size - from)
          throw Error("Incomplete range");
        return { from, bytes };
      });
      parts.set(first, task);
    }
    return task;
  }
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
    v.src = source;
  }
  function seek() {
    if (video && video.readyState >= 2 && !video.seeking && wanted !== shown)
      video.currentTime = (wanted + 0.25) / fps;
  }
  async function pump() {
    if (disposed || working || !decoder || video) return;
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
        const { from, bytes } = await read(start);
        if (disposed || video) return;
        if (Math.abs(wanted - start) > group * 2) continue;
        // Warm the next range as the eye moves into a new stretch.
        if (wanted > 1 && start + block < count)
          void read(start + block).catch(() => {});
        for (let i = start; i < start + group; i++) {
          const [offset, length] = index.samples[i];
          decoder.decode(
            new EncodedVideoChunk({
              type: i === start ? "key" : "delta",
              timestamp: i,
              data: new Uint8Array(bytes, offset - from, length),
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
      if (
        decoder &&
        !video &&
        working &&
        n !== wanted &&
        Math.floor(n / block) !== Math.floor(wanted / block)
      ) {
        // Do not queue a distant destination behind a speculative decode.
        void read(n).catch(() => {});
      }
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
