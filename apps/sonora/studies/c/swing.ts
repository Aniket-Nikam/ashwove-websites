import { $, clamp, school, reduced, scrollFrame } from "../shared";
const pattern = [0, 2, 1, 2];
let current = 0,
	preview = false,
	t = 0;
const letters = Array.from(document.querySelectorAll<HTMLElement>("h1 span"));
function paint() {
	document.querySelectorAll("#pattern b").forEach((el, j) => {
		el.classList.toggle("next", j === current);
		el.classList.toggle("done", j < current);
	});
}
function bounce(j: number) {
	if (!reduced.matches)
		$("#pattern").children[
			(preview ? Math.max(0, current) : current) % 4
		].animate([{ scale: 1.4 }, { scale: 1 }], { duration: 290 });
	const v = $(j === 2 || j > 4 ? "#hats" : "#snare");
	if (!reduced.matches) {
		const options = { duration: 330, easing: "ease-out" };
		v.querySelector(".face")?.animate(
			[
				{ transform: "rotate(0deg)" },
				{ transform: "translateY(14px) rotate(-8deg) scaleY(.9)" },
				{ transform: "rotate(4deg)" },
				{ transform: "rotate(0deg)" },
			],
			options,
		);
		v.querySelector(".stick")?.animate(
			[{ rotate: "0deg" }, { rotate: "24deg" }, { rotate: "0deg" }],
			options,
		);
		letters[j % 3].animate(
			[{ scale: 1 }, { scale: 1.1 }, { scale: 1 }],
			options,
		);
	}
}
const { hit, phrase, stop } = school(3, (j) => {
	bounce(j);
	if (preview) {
		current = (current + 1) % 4;
		paint();
		return;
	}
	current = pattern[current] === j ? current + 1 : j === 0 ? 1 : 0;
	paint();
	if (current === 4)
		$("output").textContent = "You’ve got it! Try changing the last beat.";
});
$("#hats").onclick = () => hit(2);
$("#snare").onclick = () => hit(1);
function reset() {
	stop();
	clearTimeout(t);
	preview = false;
	current = 0;
	paint();
	$("output").textContent = "Your turn";
}
$("#demo").onclick = () => {
	reset();
	preview = true;
	phrase(pattern, 500);
	$("output").textContent = "Listen, then echo the beat.";
	t = window.setTimeout(reset, 1950);
};
$("#reset").onclick = reset;
$("#burger").onclick = () =>
	$("#burger").setAttribute(
		"aria-expanded",
		String($("nav").classList.toggle("open")),
	);
$("nav").onclick = () => {
	$("#burger").setAttribute("aria-expanded", "false");
	$("nav").classList.remove("open");
};
paint();
scrollFrame(() => {
	const u = reduced.matches ? 0 : clamp(scrollY / innerHeight);
	const l = reduced.matches
		? 0.5
		: clamp(
				(innerHeight - $(".lyrics").getBoundingClientRect().top) / innerHeight,
			);
	$("#hats").style.transform =
		"rotate(" + u * 24 + "deg) translateX(" + u * -15 + "vw)";
	$("#snare").style.transform =
		"rotate(" + u * -25 + "deg) translateX(" + u * 15 + "vw)";
	letters.forEach((v, i) => {
		v.style.translate = (i % 2 ? 1 : -1) * u * (i + 1) * 3 + "vw 0";
	});
	document.querySelectorAll<HTMLElement>(".lyrics p").forEach((v, i) => {
		v.style.translate = (i % 2 ? -1 : 1) * (0.5 - l) * 12 + "vw 0";
	});
});
