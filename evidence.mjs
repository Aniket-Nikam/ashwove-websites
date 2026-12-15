import { writeFileSync } from "node:fs";
const link = (size, name, label) =>
	'<a href="' +
	size +
	name +
	'.png"><img loading="lazy" src="' +
	size +
	name +
	'.png" alt="' +
	label +
	'"><span>' +
	label +
	"</span></a>";
const row = (size, items) =>
	'<div class="row">' +
	items.map(([name, label]) => link(size, name, label)).join("") +
	"</div>";
const items = [
	["root", "Arrival"],
	["frequency", "F–01 FREQUENCY"],
	["vellum", "VELLUM"],
	["little-rill", "Little Rill"],
	["services", "Pricing"],
	["studio", "Studio"],
	["start", "Project planner"],
	["features", "Scope"],
	["brief", "Local brief"],
];
let html =
	'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ashwove review</title><style>body{font:16px system-ui;background:#e3f7ef;color:#062e2b;margin:4vw}h1,h2{font:550 3em system-ui;color:#09534b}h2{font-size:2em;margin-top:2em}.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(255px,100%),1fr));gap:16px;margin:24px 0}a{color:inherit;text-decoration:none}a:hover{color:#09534b}img{width:100%;display:block;margin-bottom:10px}video{width:100%;max-width:1100px}</style><h1>Ashwove Studio</h1><p>Local production review in Chromium. Open a frame for the original resolution. Phone and tablet views are emulated.</p><video controls preload="none" poster="1440root.png" src="Fold.mp4"></video><p><a href="Fold-mobile.mp4">Watch the mobile walkthrough ↗</a></p>';
html +=
	"<h2>The portfolio unfolds</h2>" +
	row(1440, [
		["-0", "Rest"],
		["-300", "Unwinding"],
		["-600", "Deck reveal"],
		["-783", "First project"],
	]);
for (const [id, title] of items.slice(1, 4)) {
	html += "<h2>" + title + "</h2>";
	for (const size of [1440, 390])
		html += row(
			size,
			[
				["", "Origin"],
				["-in", "Entering"],
				["-live", "Live site"],
				["-out", "Returning"],
				["-returned", "Restored"],
			].map(([key, name]) => [id + key, name]),
		);
	html += row(1440, [
		[id + "-case", "Case study"],
		[id + "-notes", "Design and technology"],
	]);
}
for (const size of [390, 320, 768, 1024, 1440])
	html +=
		"<h2>" +
		size +
		" px</h2>" +
		row(size, items.slice(0, size === 390 || size === 1440 ? 9 : 7));
writeFileSync("review/index.html", html + "</html>");
