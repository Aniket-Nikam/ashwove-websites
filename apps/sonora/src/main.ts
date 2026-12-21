import {
	warm,
	play,
	settings,
	unlock,
	hush,
	volume,
	nameOf,
	hz,
} from "./audio";
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
	document.querySelector<T>(s)!;
const click = (s: string, fn: () => void) => {
	$(s).onclick = fn;
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const names = ["Piano", "Acoustic guitar", "Electric guitar", "Drums"];
const kit = [
	"Kick",
	"Snare",
	"Hi-hat",
	"High tom",
	"Floor tom",
	"Crash",
	"Ride",
];
const pitch = [52, 180, 540, 145, 92, 440, 690];
const lessons = [
	"Shape a melody with the weight of each finger. Learn to read both clefs, build chords and accompany a singer.",
	"Feel a steel string move under your fingertip. Practise open chords, alternating bass and fingerstyle patterns to support your voice.",
	"Hear how a pickup turns a vibrating string into a signal. Control pick attack, mute unwanted notes and improvise over a blues progression.",
	"Keep the hi-hat steady while the kick and snare trade places. Learn to count subdivisions, write a fill and cue a band.",
];
const keys = ["awsedftgyhujkolp;'zxcvbnm", "asdfgh", "asdfgh", "asdfghj"];
const white = [0, 2, 4, 5, 7, 9, 11];
const chords: Record<string, number[]> = {
	Open: [0, 0, 0, 0, 0, 0],
	Em: [0, 2, 2, 0, 0, 0],
	G: [3, 2, 0, 0, 0, 3],
	C: [-1, 3, 2, 0, 1, 0],
	Am: [-1, 0, 2, 2, 1, 0],
	D: [-1, -1, 0, 2, 3, 2],
};
let inst = 0,
	octave = 60,
	sustain = false,
	chord = "Open",
	fret = 0,
	zoom = false,
	guide = -1;
let model: ReturnType<typeof import("./models").studio> | undefined,
	visible = false,
	failed = false;
const tabs = $("#tabs"),
	pads = $("#pads"),
	deck = $("#deck"),
	controls = $("#controls");
const held = new Map<string, { j: number; release: () => void }>(),
	pedal: (() => void)[] = [];
const touch = new Map<number, number>(),
	flashes = new Map<number, number>();
let example = 60;
function trace(id: string, f: number, w: number, h: number) {
	const path = document.getElementById(id)!;
	path.setAttribute(
		"d",
		Array.from({ length: 321 }, (_, x) => {
			const t = x / 320;
			return `${(x ? "L" : "M") + (w * t).toFixed(2)},${(h * (0.5 - 0.397 * Math.sin(t * Math.PI * 2 * 0.012 * f) * Math.sin(t * Math.PI))).toFixed(2)}`;
		}).join(" "),
	);
	if (!reduced.matches)
		path.animate(
			[
				{ transform: "scaleY(.22)", transformOrigin: "center" },
				{ transform: "scaleY(1)", transformOrigin: "center" },
			],
			{ duration: 230 },
		);
}
trace("wave", hz(example), 140, 36);
trace("toneWave", 0, 320, 48);
function show(i: number, n: number) {
	const f = i === 3 ? pitch[n] : hz(n);
	const txt = i === 3 ? kit[n] : `${nameOf(n)}　${f.toFixed(2)} Hz`;
	$("#pitch").textContent = txt;
	$("#note").textContent = txt;
	trace("wave", f, 140, 36);
	trace("toneWave", f, 320, 48);
}
function exhibit(n: number) {
	example = n;
	play(0, n);
	show(0, n);
	if (!reduced.matches)
		$("#strike").animate([{ scale: ".8" }, { scale: "1" }], { duration: 320 });
}
function fallback() {
	$("#sculpture").innerHTML =
		`<svg viewBox="0 0 500 450" width="100%" height="100%">${Array.from({ length: 46 }, (_, k) => `<g transform="translate(${240 + 140 * Math.sin(k * 0.146)} ${30 + k * 8.4}) rotate(${45 * Math.sin(k * 0.146)})"><rect x="-76" width="152" height="10" fill="#eee9dc" stroke="#544f46"/>${white.includes(k % 12) ? '<rect width="83" height="7" fill="#211f1c"/>' : ""}</g>`).join("")}</svg>`;
}
fallback();
warm(0);
const soundAvailable = typeof AudioContext !== "undefined";
if (!soundAvailable) {
	$("#sound span").textContent = "Visual only";
	$("#mute").hidden = true;
	$("#level").parentElement!.hidden = true;
	$("#volume").insertAdjacentHTML(
		"afterbegin",
		"<p>Web Audio unavailable. Use a browser with sound support to hear and record notes.</p>",
	);
	$<HTMLButtonElement>("#record").disabled = true;
	$("#room").insertAdjacentHTML(
		"afterbegin",
		"<p>Visual practice only. This browser has no Web Audio support.</p>",
	);
}
document.querySelectorAll('a[href="#room"]').forEach((a) => {
	a.addEventListener("click", () => {
		if (soundAvailable) unlock();
	});
});
click("#strike", () => exhibit(example));
import("./ribbon")
	.then((m) => m.ribbon($("#sculpture"), exhibit, fallback))
	.catch(fallback);
const toggle = (a: string, b: string) => {
	const on = $(a).getAttribute("aria-expanded") !== "true";
	$(a).setAttribute("aria-expanded", String(on));
	$(b).classList.toggle("open", on);
	if (b === "#volume") $(b).hidden = !on;
};
click("#toggle", () => toggle("#toggle", "#menu"));
click("#sound", () => toggle("#sound", "#volume"));
function closeMenus() {
	if (!$("#volume").hidden) toggle("#sound", "#volume");
	if ($("#menu").classList.contains("open")) toggle("#toggle", "#menu");
}
document.addEventListener("click", (e) => {
	if (!(e.target as Element).closest("#toggle,#sound,#volume")) closeMenus();
});
function sync() {
	volume();
	$("#mute").textContent = settings.muted ? "Unmute" : "Mute";
	$("#sound").classList.toggle("silent", settings.muted);
	if (soundAvailable)
		$("#sound span").textContent = settings.muted ? "Muted" : "Sound";
	$<HTMLInputElement>("#level").value = String(settings.volume);
	try {
		localStorage.setItem(
			"sonora-volume",
			JSON.stringify([settings.muted, settings.volume]),
		);
	} catch {}
}
try {
	[settings.muted, settings.volume] = JSON.parse(
		localStorage.getItem("sonora-volume") || "[false,65]",
	);
} catch {}
sync();
click("#mute", () => {
	settings.muted = !settings.muted;
	sync();
});
$("#level").oninput = (e) => {
	settings.volume = +(e.target as HTMLInputElement).value;
	settings.muted = false;
	sync();
};
const courses = $("#courses");
names.forEach((name, i) => {
	const b = document.createElement("button");
	b.textContent = name;
	b.onclick = () => select(i);
	tabs.append(b);
	const d = document.createElement("details");
	const paths = Array.from({ length: 10 }, (_, k) =>
		i === 0
			? `<path d="M${10 + k * 13} 4v${white.includes(k) ? 54 : 30}"/>`
			: i === 3
				? `<ellipse cx="${40 + k * 7}" cy="31" rx="29" ry="27"/>`
				: `<path d="M0 31 Q35 ${i === 1 ? k * 7 : k * 10} 70 31 T140 31"/>`,
	).join("");
	d.innerHTML = `<summary><svg aria-hidden="true" viewBox="0 0 140 62">${paths}</svg>${name}</summary><div><p>${lessons[i]}</p><button class="cta">Try a lesson ↗</button><button>Play ↑</button></div>`;
	d.querySelectorAll("button")[0].onclick = () => trial(i);
	d.querySelectorAll("button")[1].onclick = () => {
		select(i);
		location.hash = "room";
	};
	courses.append(d);
});
click("#lesson", () => {
	(courses.children[inst] as HTMLDetailsElement).open = true;
});
const dialog = $<HTMLDialogElement>("dialog"),
	form = $<HTMLFormElement>("form");
function trial(i: number) {
	silence();
	form.hidden = false;
	$("#confirmation").hidden = true;
	$<HTMLSelectElement>("#choice").selectedIndex = i;
	dialog.showModal();
}
document.querySelectorAll<HTMLButtonElement>(".trial").forEach((b) => {
	b.onclick = () => trial(inst);
});
click("#close", () => dialog.close());
dialog.onclose = () => form.reset();
form.onsubmit = (e) => {
	e.preventDefault();
	form.hidden = true;
	$("#confirmation").hidden = false;
	$("#confirmation").textContent =
		`Demo complete. Your ${$<HTMLSelectElement>("#choice").value.toLowerCase()} preference was previewed here. No message was sent and no lesson was booked.`;
	form.reset();
	$("#close").focus();
};
const compact = matchMedia("(max-width:800px)");
function build() {
	$("#angle").hidden = !model;
	$("#angle").textContent = "Side view ↗";
	pads.classList.toggle("lite", !model);
	pads.classList.remove("tilted");
	if (model) model.build(inst, zoom);
}
function fail() {
	failed = true;
	model = undefined;
	$("#model").replaceChildren();
	build();
}
let loading = false;
async function load() {
	if (loading || failed || model) return;
	loading = true;
	try {
		model = (await import("./models")).studio($("#model"), fail);
		build();
	} catch (e) {
		console.warn(e);
		fail();
	}
}
new IntersectionObserver(
	([e]) => {
		if (e.isIntersecting) void load();
	},
	{ rootMargin: "180px" },
).observe(deck);
new IntersectionObserver(([e]) => {
	visible = e.isIntersecting;
}).observe(deck);
new IntersectionObserver(([e]) => {
	if (!e.isIntersecting) silence();
}).observe($("#room"));
const patterns = [
	[0, 4, 7, 4, 2, 0],
	[0, 1, 2, 3, 4, 5],
	[0, 2, 4, 5, 4, 2],
	[0, 2, 1, 2, 0, 2, 1],
];
function guided() {
	const seq = patterns[inst];
	const btn = $("#guide");
	btn.classList.toggle("active", guide >= 0);
	btn.textContent = guide < 0 ? "Guide me" : "End guide";
	pads.querySelectorAll("button").forEach((b, j) => {
		b.classList.toggle("guide", seq[guide] === j);
	});
	$("#instruction").textContent =
		guide < 0
			? [
					"Press the keys or use the letters shown. Hold two notes together to hear an interval.",
					"Drag across the strings or use A–H. Choose a chord to change where each string is fretted.",
					"Pluck or drag across the strings. Compare a clean chord with the same chord in overdrive.",
					"Tap the kit or use A–J. Trade the kick and snare against a steady hi-hat.",
				][inst]
			: guide === seq.length
				? "Phrase complete. Try recording it in your loop."
				: `Play the highlighted part. ${seq.map((j, k) => (k === guide ? `[${keys[inst][j].toUpperCase()}]` : keys[inst][j].toUpperCase())).join("  ")}`;
}
click("#guide", () => {
	guide = guide < 0 ? 0 : -1;
	if (guide === 0 && inst % 3) {
		chord = "Open";
		fret = 0;
		options();
		labels();
	}
	guided();
});
function note(j: number) {
	if (inst === 0) return octave + j;
	if (inst === 3) return j;
	const shift = chords[chord][j];
	return shift < 0 ? -1 : [40, 45, 50, 55, 59, 64][j] + shift + fret;
}
function labels() {
	Array.from(pads.children).forEach((b, j) => {
		const n = note(j),
			label = inst === 3 ? kit[j] : n < 0 ? "Muted" : nameOf(n);
		const key = (keys[inst][j] || "").toUpperCase();
		b.setAttribute("aria-label", `${label} ${key}`);
		b.setAttribute("title", label);
		if (inst % 3 && !zoom) {
			const stop = chords[chord][j] + fret;
			const x =
				10 * (0.06 + 3.17 - 6.92 * 2 ** (-(stop - 0.45) / 12)) +
				50 -
				(20 + j * 10);
			b.innerHTML =
				"<span>" +
				key +
				(compact.matches ? "" : " · ") +
				(compact.matches ? "" : n < 0 ? "×" : label) +
				"</span>" +
				(n >= 0 && stop > 0
					? '<i class="finger" style="left:' +
						(x * deck.clientWidth) / 100 +
						'px"></i>'
					: "");
			return;
		}
		b.innerHTML = `<span>${inst === 3 ? `${label} ${key}` : n < 0 ? "×" : key || label}</span>`;
	});
}
function layout() {
	let html = "";
	function pad(j: number, x: number, y: number, w: number, h: number, cl = "") {
		return `<button class="${cl}" data-id="${j}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`;
	}
	if (inst === 0) {
		const count = compact.matches ? 8 : 15;
		for (let j = 0; j <= (count === 8 ? 12 : 24); j++) {
			const b = !white.includes(j % 12),
				pos = white.filter((n) => n < j % 12).length + Math.floor(j / 12) * 7;
			const w = 94.5 / count;
			html += pad(
				j,
				2.75 + w * (pos - (b ? 0.3 : 0)),
				18,
				w * (b ? 0.6 : 1),
				b ? 43 : 72,
				b ? "black" : "key",
			);
		}
	} else if (inst === 3) {
		const ratio = deck.clientWidth / deck.clientHeight;
		[
			[0.49, 0.704, 0.195],
			[0.28, 0.63, 0.148],
			[0.107, 0.39, 0.102],
			[0.416, 0.29, 0.119],
			[0.69, 0.59, 0.15],
			[0.25, 0.225, 0.145],
			[0.855, 0.28, 0.139],
		].forEach(([x, y, r], j) => {
			const width = r * Math.min(1, 1.29 / ratio, 0.755);
			html += pad(
				j,
				100 * (x - width),
				100 * (y - width * ratio),
				width * 200,
				width * ratio * 200,
				"drum",
			);
		});
	} else {
		const spacing = zoom ? 9.9 : (1.07 * deck.clientWidth) / deck.clientHeight;
		for (let j = 0; j < 6; j++)
			html += zoom
				? pad(j, 0, 50 + (j - 3) * spacing, 100, spacing, "string")
				: pad(j, 20 + j * 10, 101, 9, 0, "string");
	}
	pads.classList.toggle("full", !zoom);
	pads.innerHTML = html;
	if (inst % 3 && !zoom) {
		const w = deck.clientWidth,
			h = deck.clientHeight;
		Array.from(pads.children).forEach((b, j) => {
			const st = (b as HTMLElement).style;
			st.setProperty("--sw", 0.84 * w + "px");
			st.setProperty("--sl", (0.11 - 0.2 - j * 0.1) * w + "px");
			st.setProperty("--sh", 0.0107 * w + "px");
			st.setProperty(
				"--st",
				-0.51 * h + (j - 3) * 0.0107 * w - 0.005 * h + "px",
			);
		});
	}
	labels();
	guided();
	build();
}
function options() {
	controls.innerHTML = "";
	function button(txt: string, fn: () => void, pressed?: boolean) {
		const b = document.createElement("button");
		b.textContent = txt;
		b.onclick = fn;
		if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
		controls.append(b);
		return b;
	}
	if (!inst) {
		const change = (by: number) => {
			octave += by;
			labels();
			oct.textContent = `C${octave / 12 - 1}`;
			down.disabled = octave === 48;
			up.disabled = octave === (compact.matches ? 72 : 60);
		};
		const down = button("− Octave", () => change(-12)),
			oct = document.createElement("span");
		controls.append(oct);
		const up = button("+ Octave", () => change(12));
		change(0);
		const s = button(
			"Sustain",
			() => {
				sustain = !sustain;
				s.setAttribute("aria-pressed", String(sustain));
				if (!sustain) {
					pedal.forEach((f) => {
						f();
					});
					pedal.length = 0;
				}
			},
			sustain,
		);
	} else if (inst !== 3) {
		function selectBox(
			name: string,
			list: string[],
			value: string,
			fn: (s: string) => void,
		) {
			const label = document.createElement("label");
			label.textContent = name;
			const sel = document.createElement("select");
			for (const item of list) sel.add(new Option(item, item));
			sel.value = value;
			sel.onchange = () => {
				guide = -1;
				fn(sel.value);
				labels();
				guided();
			};
			label.append(sel);
			controls.append(label);
		}
		selectBox("Chord", Object.keys(chords), chord, (v) => (chord = v));
		selectBox(
			"Capo",
			["0", "1", "2", "3", "4", "5"],
			String(fret),
			(v) => (fret = +v),
		);
		button("Strum", () => {
			for (let j = 0; j < 6; j++) strike(j, "", j * 0.027);
		});
		const z = button(zoom ? "Full guitar" : "Close-up", () => {
			zoom = !zoom;
			z.textContent = zoom ? "Full guitar" : "Close-up";
			layout();
		});
		if (inst === 2) {
			const drive = button(
				"Overdrive",
				() => {
					settings.drive = !settings.drive;
					drive.setAttribute("aria-pressed", String(settings.drive));
				},
				settings.drive,
			);
			for (const prop of ["tone", "gain"] as const) {
				const l = document.createElement("label");
				l.textContent = prop === "tone" ? "Tone" : "Volume";
				const slider = document.createElement("input");
				slider.type = "range";
				slider.value = String(settings[prop]);
				slider.oninput = () => (settings[prop] = +slider.value);
				l.append(slider);
				controls.append(l);
			}
		}
	} else
		controls.textContent =
			"A kick · S snare · D hats · F / G toms · H crash · J ride";
}
function select(i: number) {
	silence();
	inst = i;
	warm(i);
	sustain = false;
	chord = "Open";
	fret = 0;
	guide = -1;
	zoom = compact.matches && i % 3 !== 0;
	octave = 60;
	Array.from(tabs.children).forEach((b, k) => {
		b.setAttribute("aria-pressed", String(i === k));
	});
	deck.className = i === 3 ? "kit" : i ? "guitar" : "";
	$("#lesson").textContent = `${names[i]} lessons ↓`;
	$("#note").textContent =
		i === 3 ? "Tap the kit" : i ? "Pluck a string" : "Play a key";
	trace("toneWave", 0, 320, 48);
	options();
	layout();
}
click("#angle", () => {
	const tilt = !!model?.tilt();
	pads.classList.toggle("tilted", tilt);
	$("#angle").textContent = tilt ? "Front view ↙" : "Side view ↗";
});
function flash(j: number) {
	const b = pads.children[j];
	if (!b) return;
	b.classList.add("pressed");
	model?.pulse(j);
	clearTimeout(flashes.get(j));
	flashes.set(
		j,
		window.setTimeout(() => {
			if (![...held.values()].some((v) => v.j === j))
				b.classList.remove("pressed");
		}, 210),
	);
}
function strike(j: number, id = "", delay = 0) {
	if (!pads.children[j] || held.has(id)) return;
	const n = note(j);
	if (n < 0) return;
	const release = play(inst, n, delay);
	if (id && inst === 0) held.set(id, { j, release });
	show(inst, n);
	flash(j);
	if (guide >= 0 && patterns[inst][guide] === j) {
		guide++;
		guided();
	}
	if (recording) {
		const step = Math.min(
			15,
			Math.round((unlock().currentTime - start + delay) / 0.25),
		);
		if (
			step >= 0 &&
			step < 16 &&
			!takes[inst].some((e) => e.step === step && e.n === n)
		) {
			takes[inst].push({ step, n, j, drive: settings.drive });
			score();
		}
	}
}
function lift(id: string) {
	const v = held.get(id);
	if (!v) return;
	held.delete(id);
	if (sustain) pedal.push(v.release);
	else v.release();
	if (![...held.values()].some((a) => a.j === v.j))
		pads.children[v.j]?.classList.remove("pressed");
}
function padId(el: Element | null) {
	const s = el?.closest("button")?.dataset.id;
	return s === undefined ? -1 : Number(s);
}
pads.onpointerdown = (e) => {
	if (e.button !== 0) return;
	const j = padId(e.target as Element);
	if (j < 0) return;
	e.preventDefault();
	pads.setPointerCapture(e.pointerId);
	touch.set(e.pointerId, j);
	strike(j, String(e.pointerId));
};
pads.onpointermove = (e) => {
	const prev = touch.get(e.pointerId);
	if (prev === undefined) return;
	const j = padId(document.elementFromPoint(e.clientX, e.clientY));
	if (j === prev || j < 0) return;
	lift(String(e.pointerId));
	touch.set(e.pointerId, j);
	if (inst % 3)
		for (let k = prev + Math.sign(j - prev); k !== j; k += Math.sign(j - prev))
			strike(k);
	strike(j, String(e.pointerId));
};
pads.onlostpointercapture =
	pads.onpointercancel =
	pads.onpointerup =
		(e) => {
			touch.delete(e.pointerId);
			lift(String(e.pointerId));
		};
pads.onclick = (e) => {
	const j = padId(e.target as Element);
	if (!e.detail && j >= 0) strike(j);
};
window.addEventListener("keydown", (e) => {
	if (dialog.open) return;
	if (e.key === "Escape") {
		closeMenus();
		silence();
		return;
	}
	if (
		!visible ||
		e.altKey ||
		e.ctrlKey ||
		e.metaKey ||
		e.repeat ||
		e.key.length !== 1 ||
		(e.target as Element).closest("input,select,textarea,[contenteditable]")
	)
		return;
	const j = keys[inst].indexOf(e.key.toLowerCase());
	if (j >= 0) {
		e.preventDefault();
		strike(j, e.code);
	}
});
window.addEventListener("keyup", (e) => lift(e.code));
type EventNote = { step: number; n: number; j: number; drive: boolean };
const takes: EventNote[][] = [[], [], [], []],
	muted = new Set<number>();
let recording = false,
	running = false,
	start = 0,
	timer = 0,
	next = 0;
const status = $("#status");
function score() {
	const box = $("#score");
	box.innerHTML = "";
	takes.forEach((events, i) => {
		if (!events.length) return;
		const row = document.createElement("div");
		row.className = "track";
		row.innerHTML = `<span>${names[i]}</span><div class="bars">${events.map((e) => `<b title="${i === 3 ? kit[e.n] : nameOf(e.n)}" style="left:${e.step * 6.25}%;bottom:${i === 3 ? e.n * 13 : (e.n - 40) * 1.95}%"></b>`).join("")}</div><button>${muted.has(i) ? "Unmute" : "Mute"}</button><button>Clear</button>`;
		const [m, c] = row.querySelectorAll("button");
		m.setAttribute("aria-label", `${m.textContent} ${names[i]}`);
		c.setAttribute("aria-label", `Clear ${names[i]}`);
		m.onclick = () => {
			if (muted.has(i)) muted.delete(i);
			else muted.add(i);
			score();
		};
		c.onclick = () => {
			stop();
			takes[i] = [];
			muted.delete(i);
			score();
		};
		box.append(row);
	});
	$<HTMLButtonElement>("#listen").disabled = !takes.some((t) => t.length);
}
function stop() {
	running = recording = false;
	clearInterval(timer);
	hush();
	$("#record").textContent = "● Record";
	$("#listen").textContent = "▶ Play loop";
	$("#score").style.setProperty("--cursor", "0%");
	status.textContent = !soundAvailable
		? "Recording needs Web Audio support."
		: "Record eight beats, switch instruments and play along. Your music stays in this tab.";
}
function silence() {
	held.clear();
	touch.clear();
	pedal.length = 0;
	pads.querySelectorAll(".pressed").forEach((el) => {
		el.classList.remove("pressed");
	});
	stop();
}
function begin(rec: boolean) {
	if (running) {
		const same = recording === rec;
		stop();
		if (same) return;
	}
	const c = unlock();
	recording = rec;
	running = true;
	start = c.currentTime + 0.045;
	next = 0;
	if (rec) {
		muted.delete(inst);
		$("#record").textContent = "■ Finish";
	} else $("#listen").textContent = "■ Stop";
	function tick() {
		const elapsed = c.currentTime - start;
		if (recording && elapsed >= 4) {
			stop();
			score();
			status.textContent =
				"Take finished. Play your loop or record another layer.";
			return;
		}
		while (next * 0.25 < elapsed + 0.08 && (!recording || next < 16)) {
			const step = next % 16,
				delay = Math.max(0, next * 0.25 - elapsed);
			takes.forEach((events, i) => {
				if (!muted.has(i))
					for (const ev of events)
						if (ev.step === step) {
							play(i, ev.n, delay, i === 0 ? 0.55 : 0, ev.drive);
							if (i === inst) {
								flash(ev.j);
								show(i, ev.n);
							}
						}
			});
			if (recording && step % 2 === 0) play(3, 2, delay, 0.045);
			next++;
		}
		$("#score").style.setProperty(
			"--cursor",
			`${Math.max(0, (elapsed % 4) * 25)}%`,
		);
		const msg = `${(rec ? "Recording · " : "Playing · ") + String(1 + Math.floor((Math.max(0, elapsed) % 4) * 2))} / 8 beats`;
		if (status.textContent !== msg) status.textContent = msg;
	}
	tick();
	timer = window.setInterval(tick, 30);
}
click("#record", () => begin(true));
click("#listen", () => begin(false));
window.addEventListener("blur", silence);
window.addEventListener("pagehide", silence);
document.addEventListener("visibilitychange", () => {
	if (document.hidden) silence();
});
compact.onchange = () => select(inst);
new ResizeObserver(() => layout()).observe(deck);
score();
select(0);
const experiment = $("#octaves");
$("#ruler").innerHTML = Array.from(
	{ length: 13 },
	(_, k) =>
		`<path stroke="currentColor" opacity=".34" d="M${990 - 980 * 2 ** (-k / 12)} 34v165"/>`,
).join("");
let cycle = 0,
	energy = 0,
	kind = "";
function vibrate() {
	cycle = 0;
	const extent = experiment.getBoundingClientRect();
	if (extent.bottom < 0 || extent.top > innerHeight) return;
	const p = reduced.matches
		? 1
		: Math.min(
				1,
				Math.max(0, (innerHeight - extent.top) / (0.64 * innerHeight)),
			);
	const x = 10 + 490 * (1 - (1 - p) ** 3);
	document.getElementById("finger")?.setAttribute("cx", String(x));
	for (const id of ["long", "short"]) {
		const start = id === "long" ? 10 : x,
			y = id === "long" ? 64 : 174;
		const a =
			kind === "both" || kind === (id === "long" ? "low" : "high") ? energy : 0;
		const d = Array.from({ length: 101 }, (_, k) => {
			const u = k / 100;
			return `${(k ? "L" : "M") + (start + (990 - start) * u)},${y + Math.sin(Math.PI * u) * (a * 36 * Math.cos((1 - energy) * 26 * (id === "long" ? 1 : 2)) + (id === "short" ? 12 * (1 - p) : 0))}`;
		}).join("");
		document.getElementById(id)?.setAttribute("d", d);
	}
	energy = Math.max(0, energy - 0.022);
	if (energy) cycle = requestAnimationFrame(vibrate);
}
window.addEventListener("scroll", () => {
	if (!cycle) cycle = requestAnimationFrame(vibrate);
});
for (const id of ["low", "high", "both"])
	click(`#${id}`, () => {
		warm(1);
		kind = id;
		if (id !== "high") play(1, 45);
		if (id !== "low") play(1, 57);
		$(`#${id}`).classList.add("playing");
		setTimeout(() => $(`#${id}`).classList.remove("playing"), 700);
		energy = reduced.matches ? 0 : 1;
		if (!cycle) cycle = requestAnimationFrame(vibrate);
	});
new IntersectionObserver(([e]) => {
	if (e.isIntersecting) {
		warm(1);
		if (!cycle) vibrate();
	}
}).observe(experiment);
