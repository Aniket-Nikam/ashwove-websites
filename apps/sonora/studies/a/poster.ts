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
		$("#riff svg").animate(
			[{ rotate: "0deg" }, { rotate: "17deg" }, { rotate: "0deg" }],
			{
				duration: 260,
			},
		);
	}
});
$("#copper").innerHTML = Array.from(
	{ length: 6 },
	(_, j) =>
		'<path stroke-width="' +
		(4 - j * 0.57) +
		'" d="M0 ' +
		(43 + 23 * j) +
		'h460"/>' +
		[99, 153, 311, 365]
			.map(
				(x) =>
					'<circle cx="' +
					x +
					'" cy="' +
					(43 + 23 * j) +
					'" r="5" fill="currentColor"/>',
			)
			.join(""),
).join("");
$("#windings").innerHTML = [79, 291]
	.map((x) =>
		Array.from(
			{ length: 7 },
			(_, j) =>
				'<rect x="' +
				(x + 4.5 * j) +
				'" y="' +
				(22 + 1.8 * j) +
				'" width="' +
				(94 - 9 * j) +
				'" height="' +
				(157 - 3.6 * j) +
				'" rx="13" stroke-width="1.4"/>',
		).join(""),
	)
	.join("");
const seq = [0, 2, 4, 2];
$("#riff").onclick = () => phrase(seq, 260);
$("#repeat").onclick = () => phrase(seq, 570);
$("#drive").onclick = () => {
	settings.drive = !settings.drive;
	$("#drive").setAttribute("aria-pressed", String(settings.drive));
	$("#drive").textContent = settings.drive ? "Overdrive" : "Clean tone";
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
