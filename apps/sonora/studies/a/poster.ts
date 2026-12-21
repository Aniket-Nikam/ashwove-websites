import { $, school, scrollFrame, clamp, reduced } from "../shared";
import { settings, warm } from "../../src/audio";
warm(2);
const { phrase } = school(2, (j) => {
	if (!reduced.matches) {
		$(".staff").animate(
			[
				{ translate: "0 0" },
				{ translate: "0 " + (j % 2 ? -14 : 14) + "px" },
				{ translate: "0 0" },
			],
			{ duration: 270 },
		);
		$("#riff").animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], {
			duration: 260,
		});
	}
});
const seq = [0, 2, 4, 2];
$("#riff").onclick = () => phrase(seq, 260);
$("#repeat").onclick = () => phrase(seq, 570);
$("#drive").onclick = () => {
	settings.drive = !settings.drive;
	$("#drive").setAttribute("aria-pressed", String(settings.drive));
	$("#drive").textContent = settings.drive ? "Overdrive ⇄" : "Clean tone ⇄";
};
$("#menu").onclick = () =>
	$("#menu").setAttribute(
		"aria-expanded",
		String($("nav").classList.toggle("open")),
	);
$("nav").onclick = () => {
	$("#menu").setAttribute("aria-expanded", "false");
	$("nav").classList.remove("open");
};
scrollFrame(() => {
	const p = reduced.matches ? 0 : clamp(scrollY / innerHeight);
	$("h1").style.transform =
		"translateY(" + p * 18 + "vh) scale(" + (1 - 0.15 * p) + ")";
	$(".player").style.transform =
		"translateX(" + p * 9 + "vw) rotate(" + p * 7 + "deg)";
	$(".loop").style.transform = "translateY(" + p * 18 + "vh)";
	const k = reduced.matches
		? 0
		: clamp(
				($("#play").getBoundingClientRect().top / innerHeight - 0.24) * 1.7,
			);
	$("[data-stage]").style.transform =
		"rotate(" + -12 * k + "deg) translateX(" + 22 * k + "%)";
});
