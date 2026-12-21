import { $, clamp, scrollFrame, school, reduced } from "../shared";
import { warm } from "../../src/audio";
import { floatingPiano } from "./scene";
let art: ReturnType<typeof floatingPiano> | undefined;
try {
	art = floatingPiano($("#theatre"));
} catch {
	$("#theatre").innerHTML =
		'<svg viewBox="0 0 600 500" width="100%" height="100%"><circle cx="300" cy="295" r="116" fill="#ffedc4"/><text x="300" y="360" font-size="180" fill="#212040" text-anchor="middle">♫</text></svg>';
}
warm(0);
const { phrase } = school(0, (j) => art?.note(j));
$("#hear").onclick = () => phrase([0, 4, 7, 12, 7, 4], 360);
$("#again").onclick = () => phrase([0, 4, 7], 225);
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
	$(".programme button").textContent = "Try " + name.toLowerCase() + " ↗";
};
document
	.querySelectorAll<HTMLButtonElement>(".choices button")
	.forEach((el, j) => {
		el.onclick = () => change(j);
	});
change(0);
$(".orbits").innerHTML = "<i></i>".repeat(12);
scrollFrame(() => {
	const p = reduced.matches ? 0 : clamp(scrollY / (0.55 * innerHeight));
	$("header").classList.toggle("filled", scrollY > 32);
	art?.update(p);
	$(".sky").style.transform = "scale(" + (1 + 0.29 * p) + ")";
	$("h1").style.transform = "translateY(" + -p * 15 + "vh)";
	$("h1").style.opacity = String(1 - clamp(p * 1.4));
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
