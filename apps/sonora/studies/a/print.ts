import { $, clamp, reduced, scrollFrame } from "../shared";

export function printArtwork() {
	const grooves = Array.from({ length: 68 }, (_, i) => {
		const r = 119 + i * 2.6;
		const color = i % 14 < 2 ? "#080d36" : i % 5 === 1 ? "#4454a3" : "#28357d";
		return (
			'<circle r="' +
			r +
			'" stroke="' +
			color +
			'" stroke-width="' +
			(i % 7 === 0 ? 1.35 : 0.82) +
			'" fill="none"/>'
		);
	});
	// The two highlights stay still over the label as it turns.
	for (const offset of [21, 202]) {
		for (let i = 0; i < 44; i++) {
			const r = 130 + 3.95 * i;
			const length = (0.37 + 0.06 * Math.sin(i / 3)) * r;
			grooves.push(
				'<circle fill="none" r="' +
					r +
					'" stroke="#929ee4" stroke-width=".95" stroke-dasharray="' +
					length +
					' 2000" transform="rotate(' +
					(offset + 1.5 * Math.sin(i / 4)) +
					')" opacity=".62"/>',
			);
		}
	}
	$("#grooves").innerHTML = grooves.join("");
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
	$("#keybed").innerHTML =
		Array.from(
			{ length: 14 },
			(_, i) =>
				'<rect x="' +
				(20 + i * 30) +
				'" y="36" width="30" height="132" fill="var(--paper)"/>',
		).join("") +
		Array.from({ length: 14 }, (_, i) =>
			[2, 6].includes(i % 7)
				? ""
				: '<rect x="' +
					(40 + i * 30) +
					'" y="36" width="20" height="81" fill="currentColor"/>',
		).join("");
	$("#lugs").innerHTML = Array.from({ length: 9 }, (_, i) => {
		const t = ((i + 0.5) * Math.PI) / 9;
		return (
			'<g transform="translate(' +
			(227 + 149 * Math.cos(t)) +
			" " +
			(67 + 37 * Math.sin(t)) +
			')"><path d="M0 3V77"/><rect y="19" x="-5" height="42" width="10" rx="4" fill="var(--paper)"/></g>'
		);
	}).join("");
}

const ease = "cubic-bezier(.2,.75,.2,1)";
function registerCourses() {
	const panels = Array.from(document.querySelectorAll("details"));
	const prints = Array.from(
		document.querySelectorAll<SVGElement>(".print svg"),
	);
	panels.forEach((panel, i) => {
		panel.addEventListener("toggle", () => {
			if (!panel.open) return;
			prints.forEach((svg, n) => {
				svg.classList.toggle("selected", n === i);
			});
			if (reduced.matches) return;
			const svg = prints[i];
			for (const a of svg.getAnimations()) a.cancel();
			svg.animate(
				[
					{ transform: "translateY(18%) rotate(7deg)", opacity: 0 },
					{ transform: "none", opacity: 1 },
				],
				{ duration: 460, easing: ease },
			);
			panel.querySelector("p")?.animate(
				[
					{ translate: "0 -6px", opacity: 0.1 },
					{ translate: "0 0", opacity: 1 },
				],
				{ duration: 300, easing: ease },
			);
			const pieces = svg.querySelectorAll(
				i === 1 ? "#keybed rect" : i === 2 ? ".sticks" : "#copper path",
			);
			pieces.forEach((v, j) => {
				v.animate(
					[
						{ translate: "0 0" },
						{ translate: "0 " + (i === 2 ? 18 : 6) + "px" },
						{ translate: "0 0" },
					],
					{ duration: 200, delay: 130 + j * 22, easing: "ease-in-out" },
				);
			});
		});
	});
	prints[
		Math.max(
			0,
			panels.findIndex((p) => p.open),
		)
	].classList.add("selected");
}
export function bindMotion() {
	registerCourses();
	const poster = $(".poster"),
		mast = $("h1"),
		person = $(".player"),
		record = $(".platter"),
		heading = $(".editor h2"),
		rail = $(".strings"),
		strings = $("[data-stage]"),
		art = $(".print"),
		footer = $("footer"),
		header = $("header");
	const cable = $<HTMLElement>(".lead"),
		cord = $<HTMLElement>(".cord path");
	const remember = (v: number) => v.toFixed(3);
	const settle = (v: number) => 1 - (1 - clamp(v)) ** 3;
	scrollFrame(() => {
		const still = reduced.matches;
		const h = innerHeight;
		const scroll = scrollY;
		// Read the stationary parents first so reversing a scroll never feeds
		// a transformed rectangle back into its own progress calculation.
		const top = poster.offsetHeight;
		const approach = $("#approach").getBoundingClientRect();
		const v = rail.getBoundingClientRect();
		const course = $("#programmes").getBoundingClientRect();
		const close = footer.getBoundingClientRect();
		const p = still ? 0 : clamp(scroll / top);
		const q = still
			? 1
			: settle(
					(h - approach.top - record.offsetTop) /
						(Math.min(record.offsetHeight, h) * 1.15),
				);
		const k = still
			? 1
			: settle((h - v.top) / Math.min(h * 0.55, v.height * 0.82));
		const intro = still
			? 1
			: settle((h - course.top) / Math.min(course.height * 0.7, h * 0.52));
		const ending = still ? 1 : clamp((h - close.top) / close.height);
		header.classList.toggle(
			"inverted",
			approach.top <= header.offsetHeight + 2 &&
				course.top > header.offsetHeight + 2,
		);
		mast.style.translate = "0 " + remember(p * 12) + "vh";
		person.style.translate = remember(p * 4) + "vw 0";
		record.style.transform =
			"translateX(" +
			remember(29 * (1 - q)) +
			"%) rotate(" +
			remember(-74 * (1 - q)) +
			"deg)";
		cable.style.strokeDashoffset = remember(1 - q);
		const title = still
			? 1
			: settle((h - approach.top) / Math.min(h * 0.38, 260));
		heading.style.translate = remember(-3 * (1 - title)) + "vw 0";
		strings.style.transform =
			"translateX(" +
			remember(13 * (1 - k)) +
			"%) rotate(" +
			remember(-10 * (1 - k)) +
			"deg)";
		art.style.transform =
			"translateY(" +
			remember(23 * (1 - intro)) +
			"%) rotate(" +
			remember(14 * (1 - intro)) +
			"deg)";
		cord.style.strokeDashoffset = remember(1 - ending);
	});
}
