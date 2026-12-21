import { $, school, reduced } from "../shared";
import { settings, warm } from "../../src/audio";
import { printArtwork, bindMotion } from "./print";

warm(2);
const sequence = [0, 2, 4, 2];
const shortcuts = "ASDFGH";
const takes = [$("#straight"), $("#late")];
const record = $(".platter");
const guitar = $(".strings");
const staff = guitar.querySelector("svg")!;
const groove = $(".autograph svg");
const hint = $("#hint");
const playback = $<HTMLButtonElement>("#replay");
type Note = { j: number; at: number };
const memory: Note[] = [];
let transport: HTMLElement | undefined;
let pending = 0;
let playing = false;

let spin: Animation | undefined;
const platterButton = $("#turntable");
let nextTake = 0;
const letters = document.querySelectorAll("h1 tspan");

printArtwork();
staff.innerHTML = Array.from(
	{ length: 6 },
	(_, i) =>
		'<path d="M0 ' +
		(20 + i * 24) +
		'h1300" stroke-width="' +
		(2.2 - i * 0.27) +
		'"/>',
).join("");
for (const [k, take] of takes.entries()) {
	take.querySelector("i")!.innerHTML = sequence
		.map(
			(j, i) =>
				'<b style="--x:' +
				((i === 3 ? 3 + k : i) * 24 + 2) +
				"%;--y:" +
				(24 - j * 4) +
				'px"></b>',
		)
		.join("");
}

function finish() {
	clearTimeout(pending);
	transport?.classList.remove("playing");
	if (transport) transport.setAttribute("aria-pressed", "false");
	transport = undefined;
	record.classList.remove("on");
	spin?.cancel();
	platterButton.setAttribute(
		"aria-label",
		nextTake ? "Play the take with a pause" : "Play the even take",
	);
	for (const mark of document.querySelectorAll(".struck"))
		mark.classList.remove("struck");
}
function drawTake() {
	const start = memory[0]?.at ?? 0;
	const length = (memory[memory.length - 1]?.at ?? 0) - start;
	const finished = memory.length === 4;
	playback.disabled = !finished;

	const pts = sequence.map((demo, i) => {
		const j = memory[i]?.j ?? demo,
			at = memory[i]?.at ?? 0;
		const x = finished
			? 26 + 60 * i + (368 * (at - start)) / Math.max(length, 1)
			: 26 + (i === 3 ? 4 : i) * 137;
		return { x, y: 56 - j * 6.6, key: shortcuts[j] };
	});
	let line = "M0 44";
	for (const { x, y } of pts)
		line += " Q" + (x - 28) + " " + (y + 8) + " " + x + " " + y;
	groove.innerHTML =
		'<path d="' +
		line +
		' T600 46" fill="none" stroke="currentColor" stroke-width="2"/>' +
		pts
			.map(
				({ x, y, key }, idx) =>
					'<g class="' +
					(idx >= memory.length ? "ghost" : "") +
					'" transform="translate(' +
					x +
					" " +
					y +
					')"><circle r="21"/><text y="9">' +
					key +
					"</text></g>",
			)
			.join("");
	if (!memory.length) return;
	hint.textContent = finished
		? "Your last four notes, spaced as you played them."
		: memory.length === 3
			? "One more note."
			: 4 - memory.length + " more notes.";
}
function pulse(j: number) {
	if (reduced.matches) return;
	const string = staff.children[j];
	for (const a of string.getAnimations()) a.cancel();
	string.animate(
		[0, 1, -0.68, 0.41, -0.2, 0].map((v) => ({
			translate: "0 " + v * (10 - j) + "px",
		})),
		{ duration: 390 - j * 27 },
	);
	if (transport === $("#riff")) {
		const glyph = letters[j];
		glyph.animate(
			[
				{ fill: "#102b9c" },
				{ fill: "#ff5736", offset: 0.15 },
				{ fill: "#102b9c" },
			],
			{ duration: 420 },
		);
		$("#riff svg").animate(
			[{ rotate: "0deg" }, { rotate: "18deg" }, { rotate: "0deg" }],
			{ duration: 240 },
		);
	}
}
const { hit, stop } = school(
	2,
	(j) => {
		if (!playing) {
			if (transport) finish();
			const at = performance.now();
			if (memory.length && at - memory[memory.length - 1].at > 6000)
				memory.length = 0;
			memory.push({ j, at });
			if (memory.length > 4) memory.shift();
			drawTake();
		}
		pulse(j);
	},
	undefined,
	finish,
);

function listen(button: HTMLElement, notes: Note[]) {
	const cancel = button === transport;
	stop();
	if (cancel) return;
	transport = button;
	button.classList.add("playing");
	button.setAttribute("aria-pressed", "true");
	const take = takes.indexOf(button);
	if (take !== -1) {
		nextTake = 1 - take;
		platterButton.setAttribute("aria-label", "Stop the record");
		$("#side").textContent = take === 0 ? "Take one" : "Take two";
		record.classList.toggle("second", take === 1);
		record.classList.add("on");
		if (!reduced.matches) {
			spin = $(".label").animate(
				[{ transform: "rotate(-15deg)" }, { transform: "rotate(345deg)" }],
				{
					duration: notes[notes.length - 1].at + 610,
					easing: "cubic-bezier(.2,.16,.6,1)",
				},
			);
		}
	}
	const marks =
		button === playback || (button === $("#repeat") && memory.length === 0)
			? groove.querySelectorAll("g")
			: button.querySelectorAll("i b");
	const origin = performance.now();
	let index = 0;
	function next() {
		marks.forEach((mark, i) => {
			mark.classList.toggle("struck", index === i);
		});
		playing = true;
		hit(notes[index].j);
		playing = false;
		index++;
		if (index === notes.length) pending = window.setTimeout(finish, 650);
		else
			pending = window.setTimeout(
				next,
				Math.max(0, origin + notes[index].at - performance.now()),
			);
	}
	next();
}
function example(button: HTMLElement, tempo: number, pause = false) {
	button.setAttribute("aria-pressed", "false");
	button.onclick = () =>
		listen(
			button,
			sequence.map((j, i) => ({
				j,
				at: (i + Number(pause && i === 3)) * tempo,
			})),
		);
}
platterButton.onclick = () => {
	if (transport && takes.includes(transport)) stop();
	else takes[nextTake].click();
};
drawTake();
example($("#riff"), 260);
example(takes[0], 410);
example(takes[1], 410, true);
example($("#repeat"), 570, true);
playback.onclick = () => {
	const from = memory[0].at;
	listen(
		playback,
		memory.map(({ j, at }) => ({ j, at: at - from })),
	);
};
$("#drive").onclick = () => {
	settings.drive = !settings.drive;
	$("#drive").setAttribute("aria-pressed", String(settings.drive));
	$("#drive").textContent = settings.drive ? "Overdrive" : "Clean tone";
};

const nav = $("nav"),
	menu = $("#menu");
function expand(open: boolean) {
	menu.setAttribute("aria-expanded", String(open));
	nav.classList.toggle("open", open);
}
menu.onclick = () => expand(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
	if (!(e.target as Element).closest("#menu")) expand(false);
});
document.addEventListener("focusin", (e) => {
	if (!(e.target as Element).closest("header")) expand(false);
});
reduced.addEventListener("change", () => {
	if (reduced.matches) spin?.cancel();
});
bindMotion();
