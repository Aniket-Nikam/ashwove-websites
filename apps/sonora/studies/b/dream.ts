import { $, clamp, scrollFrame, school, reduced } from "../shared";
import { warm } from "../../src/audio";
import { floatingPiano } from "./scene";
let art: ReturnType<typeof floatingPiano> | undefined;
warm(0);
const song = [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0];
const keys = ["A", "", "S", "", "D", "F", "", "G", "", "H"];
const pitches = ["C", "", "D", "", "E", "F", "", "G", "", "A"];
const step = [0, 0, 1, 0, 2, 3, 0, 4, 0, 5];
const stage = $("#theatre"),
	staff = $("#staff"),
	cue = $("#instruction"),
	verse = $("#verse");
let index = 0,
	free = false,
	demo = false,
	performing = false,
	ready = false,
	timer = 0,
	activeLine = -1;
function score() {
	const line = index < 7 ? 0 : 7;
	if (line !== activeLine) {
		activeLine = line;
		const phrase = song.slice(line, line + 7);
		staff.setAttribute(
			"aria-label",
			phrase
				.map(
					(j, i) =>
						pitches[j] +
						", press " +
						keys[j] +
						" for " +
						(i === 6 ? "two beats" : "one beat"),
				)
				.join(". "),
		);
		staff.innerHTML =
			'<div class="stave"></div>' +
			phrase
				.map((j, i) => {
					const hollow = i === 6;
					const ledger = j === 0 ? '<path d="M3 46H27"/>' : "";
					return (
						'<div class="tone" style="--rise:' +
						step[j] +
						'"><svg viewBox="0 0 30 60" aria-hidden="true">' +
						ledger +
						'<path d="M20 46V14"/><ellipse cx="15" cy="46" rx="5.3" ry="3.5" transform="rotate(-20 15 46)" fill="' +
						(hollow ? "var(--night)" : "currentColor") +
						'"/></svg><span>' +
						pitches[j] +
						"</span><b>" +
						keys[j] +
						"</b></div>"
					);
				})
				.join("");
	}
	verse.textContent =
		index === 14 && !free
			? "Complete"
			: free
				? "By ear"
				: line
					? "Second phrase"
					: "First phrase";
	staff.classList.toggle("silent", free);
	staff.classList.toggle("listening", demo);
	staff.setAttribute("aria-hidden", String(free));
	staff.querySelectorAll(".tone").forEach((v, i) => {
		v.classList.toggle("past", i + line < index);
		v.classList.toggle("now", i + line === index && !free);
	});
	const j = song[index];
	stage.querySelectorAll(".hits button").forEach((v, i) => {
		v.classList.toggle("cue", i === j && !free);
	});
	cue.textContent = free
		? "Play a phrase of your own."
		: j === undefined
			? "You brought the melody home. Try it from memory."
			: (demo ? "Listen to " : "Play ") +
				pitches[j] +
				" · " +
				keys[j] +
				" on your keyboard · " +
				(index % 7 === 6 ? "two beats" : "one beat");
	$("#free").setAttribute("aria-pressed", String(free));
	$("#free").textContent = free ? "Show notes" : "Free play";
	$("#hear").setAttribute(
		"aria-label",
		demo ? "Stop listening" : "Play a piano phrase",
	);
	$("#hear").textContent = demo ? "Stop" : "▶　Listen";
	$("#again").textContent = demo ? "Stop listening" : "Hear the melody";
}
function cancel() {
	clearTimeout(timer);
	demo = false;
	score();
}
const { hit, stop } = school(
	0,
	(j) => {
		if (performing || !ready) return;
		if (demo) cancel();
		if (free || index === 14) return;
		if (song[index] === j) {
			index++;
			score();
		} else
			cue.textContent =
				"Try " + pitches[song[index]] + " again · press " + keys[song[index]];
	},
	(host, lost) => {
		art = floatingPiano(host, () => {
			art = undefined;
			lost();
		});
		art.update(move);
		return art;
	},
	cancel,
);
new MutationObserver(score).observe($(".hits"), { childList: true });
function listen() {
	const playing = demo;
	stop();
	if (playing) return;
	const resume = index;
	demo = true;
	free = false;
	index = 0;
	let deadline = performance.now();
	function next() {
		if (index === song.length) {
			index = resume === 14 ? 0 : resume;
			cancel();
			$("output").textContent = "Your turn";
			return;
		}
		performing = true;
		const beats = index % 7 === 6 ? 2 : 1;
		hit(song[index], "", beats * 0.6 - 0.08);
		deadline += beats * 600;
		performing = false;
		score();
		timer = window.setTimeout(
			() => {
				index++;
				next();
			},
			Math.max(40, deadline - performance.now()),
		);
	}
	next();
}
$("#hear").onclick = listen;
$("#again").onclick = listen;
$("#restart").onclick = () => {
	stop();
	index = 0;
	free = false;
	score();
	$("output").textContent = "Your turn";
};
$("#free").onclick = () => {
	stop();
	free = !free;
	score();
};
score();
$("#pedal").onclick = () => {
	const on = $("#pedal").getAttribute("aria-pressed") !== "true";
	$("#pedal").setAttribute("aria-pressed", String(on));
	$("#pedal").textContent = on ? "Sustain on" : "Sustain off";
};
$("#index").onclick = () => {
	$("nav").hidden = !$("nav").hidden;
	$("#index").setAttribute("aria-expanded", String(!$("nav").hidden));
};
function close() {
	$("nav").hidden = true;
	$("#index").setAttribute("aria-expanded", "false");
}
document.addEventListener("click", (e) => {
	if (!(e.target as Element).closest("#index")) close();
});
addEventListener("keydown", (e) => {
	if (e.key === "Escape") close();
});
const options = [
	[
		"Piano",
		"Individual · 45 minutes",
		"Start with a melody in one hand. Add chords in the other, then explore reading and improvisation with a teacher.",
	],
	[
		"Acoustic guitar",
		"Individual or duo · 45 minutes",
		"Build a song around open chords. Work on fingerpicking, learn to follow a singer and arrange an accompaniment.",
	],
	[
		"Drums",
		"Small group · 60 minutes",
		"Find the pulse in a recording. Trade patterns with other players and learn to hold a steady beat through a change of tempo.",
	],
];
const change = (i: number) => {
	const [name, mode, text] = options[i];
	document.querySelectorAll(".choices button").forEach((el, j) => {
		el.setAttribute("aria-pressed", String(j === i));
	});
	$(".programme h3").textContent = mode;
	$(".programme p").textContent = text;
	$(".programme button").dataset.trial = name;
	$(".programme button").textContent = "Try " + name.toLowerCase();
};
document
	.querySelectorAll<HTMLButtonElement>(".choices button")
	.forEach((el, j) => {
		el.onclick = () => change(j);
	});
change(0);
$(".orbits").innerHTML = "<i></i>".repeat(12);
let move = 0;
const flight = $(".flight"),
	opening = $(".entrance"),
	lesson = $(".lesson");
scrollFrame(() => {
	const travel = flight.clientHeight - $(".overture").clientHeight;
	const fraction = clamp(
		-flight.getBoundingClientRect().top / Math.max(travel - 90, 1),
	);
	const p = reduced.matches
		? Number(fraction >= 0.5)
		: fraction * fraction * (3 - 2 * fraction);
	move = p;
	$("header").classList.toggle("filled", scrollY > 32);
	art?.update(p);
	$(".sky").style.transform = "scale(" + (1 + 0.19 * p) + ")";
	$("h1").style.transform = "translateY(" + -p * 9 + "vh)";
	const fade = 1 - clamp(p * 3);
	$("h1").style.opacity = opening.style.opacity = String(fade);
	opening.inert = fade < 0.4;
	lesson.style.opacity = String(clamp((p - 0.88) / 0.12));
	const enabled = p === 1;
	if (enabled !== ready) {
		ready = enabled;
		if (!ready) stop();
		lesson.inert = stage.inert = !ready;
		flight.classList.toggle("ready", ready);
		score();
	}
	const k = reduced.matches
		? 0
		: clamp(
				(innerHeight - $("#approach").getBoundingClientRect().top) /
					innerHeight,
			);
	document.querySelectorAll<HTMLElement>(".orbits i").forEach((v, i) => {
		v.style.transform = "rotate(" + (i - 6) * (k * 2.8 + 1.5) + "deg)";
	});
});
