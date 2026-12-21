import { writeFile, mkdir } from "node:fs/promises";
await mkdir("public/notes", { recursive: true });
for (const [i, id] of [
	"acoustic_grand_piano",
	"acoustic_guitar_steel",
	"electric_guitar_clean",
].entries()) {
	const res = await fetch(
		"https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/" +
			id +
			"-mp3.js",
	);
	if (!res.ok) throw Error(res.statusText);
	const data = await res.text();
	for (let midi = i ? 40 : 48; midi <= (i ? 72 : 84); midi += 4) {
		const key =
			["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"][
				midi % 12
			] +
			(Math.floor(midi / 12) - 1);
		const b = data.match(
			new RegExp('"' + key + '"\\s*:\\s*"data:audio/[^;]+;base64,([^"]+)"'),
		);
		if (!b) throw Error(key + data.slice(0, 100));
		await writeFile(
			"public/notes/" + i + "-" + midi + ".mp3",
			Buffer.from(b[1], "base64"),
		);
	}
	console.log(id);
}
