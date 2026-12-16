import { statSync, existsSync, writeFileSync } from "node:fs";
const sizes = ["1440×900", "390×844", "320×844", "1024×768", "768×1024"];
const names = { proof: "Proof", garden: "Night Garden" };
let count = 0;
function check(f) {
	if (!statSync("review/" + f).size) throw Error(f);
	count++;
	return f;
}
let html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ashwove • Two studies</title>
<style>body{margin:4vw;background:#151517;color:#fff;font:17px/1.55 system-ui}a{color:inherit;text-underline-offset:5px}nav,section{display:flex;gap:3vw;flex-wrap:wrap}nav{margin-bottom:4vw}video{max-width:100%;max-height:68vh}h1{font-size:clamp(36px,6vw,90px);line-height:1;letter-spacing:-.055em}h2{margin-top:2em}summary{padding:18px 0;cursor:pointer;border-top:1px solid #555}article{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:24px;margin-bottom:3em}img{display:block;width:100%;max-height:65vh;object-fit:contain;object-position:left top;margin-bottom:10px}p{max-width:65ch}</style><h1>Ashwove / Two studies</h1><nav><a href="#proof">01 Proof</a><a href="#garden">02 Night Garden</a></nav>
<p>Chromium recordings and native-size PNGs. Choose a size to see the sequence, then open any image for full resolution. Live studies use the local preview.</p>`;
for (const [id, name] of Object.entries(names)) {
	html +=
		'<h2 id="' +
		id +
		'">' +
		name +
		'　<a href="http://127.0.0.1:4330/' +
		id +
		'">Open live ↗</a></h2><p>' +
		(id === "proof"
			? "Move the focus through the portrait, switch prints and change the page count to compare fees."
			: "Follow the flower into discovery, choose what to preserve and download the notes. Scroll on to switch projects.") +
		"</p><section>";
	for (const w of [1440, 390])
		html +=
			'<video controls playsinline preload="none" aria-label="' +
			name +
			" " +
			w +
			' pixels" poster="' +
			id +
			"-" +
			w +
			'-opening.png" src="' +
			check(id + "-" + w + ".mp4") +
			'"></video>';
	html += "</section>";
	for (const size of sizes) {
		const file = id + "-" + size.split("×")[0] + "-";
		const fees = [
			"business",
			"selection",
			...(existsSync("review/" + file + "terms.png") ? ["terms"] : []),
		];
		const work = ["frequency", "vellum", "little-rill"];
		html +=
			"<details " +
			(size === sizes[0] ? "open" : "") +
			"><summary>" +
			size +
			"</summary><article>";
		for (const state of [
			"opening",
			...(id === "proof" ? ["focus"] : []),
			"transition",
			...(id === "proof" ? [...work, ...fees] : [...fees, ...work]),
			"return",
			"keyboard",
		]) {
			const src = check(file + state + ".png");
			html +=
				'<a href="' +
				src +
				'"><img loading="lazy" alt="' +
				name +
				" " +
				state +
				" " +
				size +
				'" src="' +
				src +
				'">' +
				state.replace("-", " ") +
				" ↗</a>";
		}
		html += "</article></details>";
	}
}
writeFileSync("review/Duet.html", html + "</html>");
console.log(count, "verified assets");
