import { statSync, writeFileSync } from "node:fs";
const html = [];
let assets = 0;
function check(src) {
	if (!statSync("review/" + src).size) throw Error(src);
	assets++;
	return src;
}
const media = (size, id) => "flow-" + size + "-" + id;
html.push(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Night Garden / Approval review</title>
<style>body{margin:5vw;background:#0a1248;color:#fffaeb;font:17px/1.55 system-ui}h1,h2{font:400 clamp(42px,6vw,110px)/1 Georgia;letter-spacing:-.05em}h2{font-size:clamp(28px,3vw,56px);margin:1.6em 0 .8em}a{color:#ffcd71;text-underline-offset:5px}nav,section{display:flex;gap:3vw;align-items:start;flex-wrap:wrap}video{max-height:36vw;max-width:100%}summary{cursor:pointer;font-size:21px;padding:1em 0;border-top:1px solid #8298cf80}article{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr));gap:2em;margin-bottom:2em}article img{width:100%;object-fit:contain;object-position:left top;max-height:68vh;display:block;margin-bottom:.5em}p{max-width:70ch}figure{margin:0}figcaption{font-size:15px}.brand{width:min(100%,850px)}@media(max-width:740px){video{max-height:70vh}}</style>
<nav><a href="http://127.0.0.1:4310/">Live website ↗</a><a href="http://127.0.0.1:4310/night/identity.html">Identity and SVGs ↗</a><a href="#evidence">All full-size PNGs ↓</a></nav><h1>Night Garden</h1><p>Founder review · Local production build. The recordings show real Chromium interactions, including the time spent waiting for each live project. The enquiry uses fictional details. Nothing was sent.</p>`);
for (const [mode, title, poster] of [
	["site", "01　Discovery, work, process, pricing & brief", "opening"],
	["projects", "02　Three live projects, out and back", "frequency"],
	["cases", "03　Case studies & construction notes", "case-frequency"],
]) {
	html.push("<h2>" + title + "</h2><section>");
	for (const width of [1440, 390]) {
		const f = check(media(width, mode + ".mp4"));
		html.push(
			'<figure><video controls playsinline preload="none" poster="' +
				media(width, poster + ".png") +
				'" src="' +
				f +
				'"></video><figcaption><a href="' +
				f +
				'">' +
				(width === 1440 ? "Desktop · 1440 × 900" : "Mobile · 390 × 844") +
				"</a></figcaption></figure>",
		);
	}
	html.push("</section>");
}
html.push(
	'<h2>04　Kept Light · Candidate identity</h2><a href="flow-1440-identity.png"><img class="brand" src="flow-1440-identity.png" alt="Three symbols, hand-drawn lettering, primary logo, monochrome and inverted tests"></a><h2 id="evidence">Full-resolution evidence</h2><p>Open a group, then select a still to inspect it at its original resolution. Transition stills pause the browser animation at fixed points for inspection. The recordings show the unpaused journey, including return and reverse scrolling.</p>',
);
function group(title, size, labels) {
	html.push("<details><summary>" + title + "</summary><article>");
	for (const k of labels) {
		const f = check(media(size, k + ".png"));
		const label = k.replaceAll("-", " ");
		html.push(
			'<a href="' +
				f +
				'"><img loading="lazy" src="' +
				f +
				'" alt="' +
				label +
				'">' +
				label +
				" ↗</a>",
		);
	}
	html.push("</article></details>");
}
for (const [size, height] of [
	[1440, 900],
	[390, 844],
	[320, 844],
	[768, 1024],
	[1024, 768],
]) {
	const label = size + " × " + height + "　";
	group(label + "Studio and brief", size, [
		"identity",
		"opening",
		...(size < 741 ? ["menu"] : []),
		"forward",
		"discovery",
		"keep",
		"bridge",
		"frequency",
		"vellum",
		"little-rill",
		"studio",
		"process",
		"fees",
		"care",
		"brief1",
		"brief2",
		"brief3",
		"review",
		"estimate",
		"edit",
		"footer",
		"reverse",
		"keyboard",
	]);
	if (size === 1440 || size === 390) {
		const ids = ["frequency", "vellum", "little-rill"];
		group(
			label + "Live project transitions",
			size,
			ids.flatMap((i) => [
				i,
				...["enter", "arrival", "open", "leave", "return"].map(
					(t) => i + "-" + t,
				),
			]),
		);
		group(
			label + "Case studies and return contexts",
			size,
			ids.flatMap((i) => ["case-", "notes-", "case-back-"].map((t) => t + i)),
		);
	}
}
html.push(
	'<p><a href="' +
		check("flow-1440-failure.png") +
		'">Simulated unavailable preview and retry controls</a></p></html>',
);
writeFileSync("review/Garden-Flow.html", html.join("\n"));
console.log(assets, "local media links verified");
