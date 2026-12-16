import { writeFileSync, statSync } from "node:fs";
const file = (width, name) => {
	const f = "Imprint-" + width + name;
	if (!statSync("review/" + f).size) throw Error(f);
	return f;
};
let html = `<!doctype html><html lang=en><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ashwove / Imprint</title>
<style>body{margin:4vw;background:#e9e8df;color:#1b1c19;font:18px system-ui}h1,h2{letter-spacing:-.06em}h1{font-size:clamp(48px,9vw,144px);line-height:.96;margin:0}h2{font-size:clamp(26px,3vw,54px);margin:6vw 0 2vw}a{color:inherit}a:hover{color:#b22c0b}section{display:flex;gap:2vw;align-items:start;flex-wrap:wrap}section a{width:min(440px,100%);margin-bottom:1rem}section.phone a{width:min(230px,46%)}img{width:100%;display:block;margin:0 0 .6em}video{display:block;max-width:100%;max-height:75vh}p{max-width:64ch;line-height:1.5}</style>
<h1>Ashwove / Imprint</h1><p>An isolated study of the opening, Selected Work and redesign fees. Watch the letters RE move into FREQUENCY, then compare the printed edges under each price. The phone and tablet sizes are emulated in Chromium.</p>
<p><a href="http://127.0.0.1:4328/">Open the local study ↗</a>　 <a href="#390">Go to mobile ↓</a></p>`;
for (const [w, h] of [
	[1440, 900],
	[390, 844],
	[320, 844],
	[1024, 768],
	[768, 1024],
	[375, 667],
	[844, 390],
]) {
	html += '<h2 id="' + w + '">' + w + " × " + h + "</h2>";
	if ([1440, 390].includes(w))
		html +=
			'<video preload="none" controls poster="' +
			file(w, "-opening.png") +
			'" src="' +
			file(w, ".mp4") +
			'"></video><p>Open any still at its original resolution.</p>';
	html += '<section class="' + (w < 800 ? "phone" : "wide") + '">';
	for (const [key, label] of Object.entries({
		opening: "Opening",
		reform: "Shared letters",
		work: "Selected Work",
		change: "Changing composition",
		pricing: "Starter",
		home: "Homepage",
		pro: "Professional",
		advanced: "Advanced",
		reduced: "Reduced motion",
	})) {
		if (h < 711 && ["reform", "change", "reduced"].includes(key)) continue;
		const f = file(w, "-" + key + ".png");
		html +=
			'<a href="' +
			f +
			'"><img loading="lazy" alt="" src="' +
			f +
			'">' +
			label +
			"</a>";
	}
	html += "</section>";
}
writeFileSync("review/Imprint.html", html + "</html>");
