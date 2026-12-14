import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const detail = process.argv[2] === "details";
const path = detail ? "public/details.mp4" : "public/court.mp4";
const file = readFileSync(path);
const avcOffset = file.indexOf("avcC");
if (avcOffset < 4) throw Error("Expected an AVC stream");
const avc = file.subarray(
  avcOffset + 4,
  avcOffset - 4 + file.readUInt32BE(avcOffset - 4),
);
const codec = "avc1." + avc.subarray(1, 4).toString("hex");
const { packets } = JSON.parse(
  execFileSync("ffprobe", [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "packet=pos,size,flags,dts,pts",
    "-of",
    "json",
    path,
  ]),
);
if (packets.length !== (detail ? 144 : 384)) throw Error("Unexpected duration");
const samples = packets.map(({ pos, size, flags, dts, pts }, i) => {
  if (pts !== dts || (i % 6 === 0 && !flags.includes("K")))
    throw Error("Expected a closed six-frame group without reordering");
  return [+pos, +size];
});
writeFileSync(
  detail ? "details.json" : "samples.json",
  JSON.stringify({ avc: [...avc], codec, samples }) + "\n",
);
const frames = detail ? [47, 95, 143] : [0, 30, 87, 164, 265, 383];
frames.forEach((frame, i) =>
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-ss",
    String(frame / 24),
    "-i",
    path,
    "-frames:v",
    "1",
    "-quality",
    "92",
    detail
      ? `../public/studies/m${i}.webp`
      : i === 0
        ? "public/pool.webp"
        : `../public/studies/${i}.webp`,
  ]),
);
console.log(codec, packets.length, file.length);
