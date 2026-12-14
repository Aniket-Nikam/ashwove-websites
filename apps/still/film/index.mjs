import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const path = "public/court.mp4";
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
if (packets.length !== 384) throw Error("Unexpected duration");
const samples = packets.map(({ pos, size, flags, dts, pts }, i) => {
  if (pts !== dts || (i % 6 === 0 && !flags.includes("K")))
    throw Error("Expected a closed six-frame group without reordering");
  return [+pos, +size];
});
writeFileSync(
  "samples.json",
  JSON.stringify({ avc: [...avc], codec, samples }) + "\n",
);
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  path,
  "-frames:v",
  "1",
  "-quality",
  "92",
  "public/pool.webp",
]);
console.log(codec, packets.length, file.length);
