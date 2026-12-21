import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
mkdirSync("c/kit", { recursive: true });
// Preserve the existing kit's synthesis equations for ports with no Web Audio.
function drum(n) {
	let seed = 7919 + n;
	const count = 44100 * 2,
		bytes = new ArrayBuffer(44 + count * 2),
		d = new DataView(bytes);
	const text = (k, s) => {
		for (let j = 0; j < s.length; j++) d.setUint8(k + j, s.charCodeAt(j));
	};
	text(0, "RIFF");
	d.setUint32(4, bytes.byteLength - 8, true);
	text(8, "WAVEfmt ");
	d.setUint32(16, 16, true);
	d.setUint16(20, 1, true);
	d.setUint16(22, 1, true);
	d.setUint32(24, 44100, true);
	d.setUint32(28, 88200, true);
	d.setUint16(32, 2, true);
	d.setUint16(34, 16, true);
	text(36, "data");
	d.setUint32(40, count * 2, true);
	let last = 0;
	const f = [52, 180, 540, 145, 92, 440, 690][n],
		tau = [0.22, 0.14, 0.043, 0.24, 0.32, 0.66, 0.42][n];
	for (let j = 0; j < count; j++) {
		seed = (seed * 16807) % 2147483647;
		const t = j / 44100,
			noise = seed / 1073741824 - 1,
			b = Math.sin(6.283 * f * (t + 0.021 * (1 - Math.exp(-t * 90))));
		const v =
			n === 2 || n > 4
				? 0.29 * (noise - last) + 0.09 * Math.sin(6.28 * f * 6.43 * t)
				: 0.75 * b +
					(n === 1 ? 0.91 : 0.12) * noise * Math.exp(-t * (n === 1 ? 1 : 75));
		d.setInt16(44 + j * 2, 15000 * v * Math.exp(-t / tau), true);
		last = noise;
	}

	return Buffer.from(bytes);
}
for (let n = 0; n < 7; n++)
	execFileSync(
		"ffmpeg",
		[
			"-loglevel",
			"error",
			"-y",
			"-f",
			"wav",
			"-i",
			"pipe:0",
			"-b:a",
			"96k",
			"c/kit/" + n + ".mp3",
		],
		{ input: drum(n) },
	);
