import { media, stopMedia } from "./media";
import { play, hush, warm, volume, settings, nameOf } from "../src/audio";
import type { studio } from "../src/models";
let drums: number[][] = [];
export const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
	document.querySelector<T>(s)!;
export const reduced = matchMedia("(prefers-reduced-motion:reduce)");
export const small = matchMedia("(max-width:800px)");
export function scrollFrame(fn: () => void) {
	let pending = false;
	const schedule = () => {
		if (pending) return;
		pending = true;
		requestAnimationFrame(() => {
			pending = false;
			fn();
		});
	};
	addEventListener("scroll", schedule, { passive: true });
	addEventListener("resize", schedule);
	reduced.addEventListener("change", schedule);
	schedule();
}
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export interface Grand {
	layout: (buttons: HTMLElement[]) => void;
	strike: (j: number, held: boolean) => void;
	lift: (j: number) => void;
	reset: () => void;
}
export function school(
	i: 0 | 2 | 3,
	response: (j: number) => void,
	createGrand?: (mesh: HTMLElement, fail: () => void) => Grand,
	onStop?: () => void,
) {
	const names = ["Piano", "Acoustic guitar", "Electric guitar", "Drums"];
	const pieces = [
		"Kick",
		"Snare",
		"Hi-hat",
		"High tom",
		"Floor tom",
		"Crash",
		"Ride",
	];
	const keys = ["awsedftgyhujkolp;'zxcvbnm", "", "asdfgh", "asdfghj"][i];
	const stage = $("[data-stage]"),
		out = $("output");
	const guitar = [40, 45, 50, 55, 59, 64];
	const midi = (j: number) => (i === 0 ? 60 + j : i === 2 ? guitar[j] : j);
	const word = (j: number) => (i === 3 ? pieces[j] : nameOf(midi(j)));
	const native = typeof AudioContext !== "undefined",
		can = native || typeof Audio !== "undefined";
	const sound = $<HTMLButtonElement>(".audio");
	function mute() {
		sound.innerHTML =
			'<svg viewBox="0 0 22 22" aria-hidden="true" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M2 9v4m6-10v16m6-13v10m6-8v6"/></svg><span>' +
			(can ? (settings.muted ? "Muted" : "Sound") : "Visual only") +
			"</span>";
		sound.setAttribute("aria-pressed", String(settings.muted));
		sound.setAttribute("aria-label", can ? "Mute sound" : "Audio unavailable");
		volume();
		if (settings.muted) stopMedia();
	}
	if (!native && i === 2) {
		const drive = $<HTMLButtonElement>("#drive");
		drive.hidden = true;
	}
	sound.onclick = () => {
		settings.muted = !settings.muted;
		mute();
	};
	mute();
	if (!can) {
		sound.disabled = true;
		out.textContent = "This browser supports visual practice only.";
	}
	document.body.insertAdjacentHTML(
		"afterbegin",
		'<a class="skip" href="#lesson">Skip to first lesson</a>',
	);
	document.body.insertAdjacentHTML(
		"beforeend",
		`<dialog aria-labelledby="trial-title"><button aria-label="Close">×</button><h2 id="trial-title">Try a lesson</h2><p>Preview an enquiry with fictional adult details. Nothing is sent or booked.</p>
 <form><label>Instrument<select name="instrument">${names.map((n) => "<option>" + n + "</option>").join("")}</select></label>
 <label>Experience<select><option>Just beginning</option><option>Intermediate</option><option>Advanced</option></select></label>
 <label>Lesson style<select><option>One to one</option><option>Small group</option></select></label>
 <label>Availability<select><option>Weekdays</option><option>Evenings</option><option>Weekends</option></select></label>
 <label>What would you like to learn?<input placeholder="An opening riff" maxlength="80"></label><label>Adult contact<input required autocomplete="off" pattern=".*\\S.*" placeholder="Alex Example"></label>
 <label>Demo email · use example.com<input required type="email" autocomplete="off" pattern="[^@ ]+@example\\.com" placeholder="alex@example.com" title="Use an address ending in @example.com"></label>
 <button>Preview enquiry</button></form><p hidden role="status">Preview complete. No information was saved or sent.</p></dialog>`,
	);
	const dialog = $<HTMLDialogElement>("dialog"),
		form = $<HTMLFormElement>("dialog form"),
		choice = $<HTMLSelectElement>("[name=instrument]");
	document.querySelectorAll<HTMLButtonElement>("[data-trial]").forEach((b) => {
		b.onclick = () => {
			stop();
			form.hidden = false;
			$("dialog [role=status]").hidden = true;
			choice.value = b.dataset.trial || names[i];
			dialog.showModal();
		};
	});
	$("dialog button").onclick = () => dialog.close();
	form.onsubmit = (e) => {
		e.preventDefault();
		form.reset();
		form.hidden = true;
		$("dialog [role=status]").hidden = false;
		$("dialog button").focus();
	};
	dialog.onclose = () => form.reset();
	stage.innerHTML =
		'<div class="mesh" aria-hidden="true"></div><div class="hits" role="group" aria-label="Play ' +
		names[i] +
		'"></div>';
	const hits = $(".hits");
	let grand: Grand | undefined;
	const pressed = new Map<string, number>();
	let model: ReturnType<typeof studio> | undefined,
		loaded = false;
	const released = new Set<() => void>();
	document.querySelector("#pedal")?.addEventListener("click", () => {
		if (
			document.querySelector("#pedal")?.getAttribute("aria-pressed") === "true"
		) {
			for (const end of released) end();
			released.clear();
		}
	});
	const held = new Map<string, () => void>(),
		drag = new Map<number, number>(),
		pending = new Map<number, number>(),
		timers = new Set<number>();
	function fail() {
		model = undefined;
		grand = undefined;
		stage.classList.add("lite");
		layout();
		$(".mesh").replaceChildren();
	}
	function layout() {
		const ratio = stage.clientWidth / stage.clientHeight;
		let html = "";
		function add(
			j: number,
			x: number,
			y: number,
			w: number,
			h: number,
			cl: string,
		) {
			const key = keys[j].toUpperCase();
			html +=
				'<button data-j="' +
				j +
				'" class="' +
				cl +
				'" aria-label="' +
				word(j) +
				" " +
				key +
				'" style="left:' +
				x +
				"%;top:" +
				y +
				"%;width:" +
				w +
				"%;height:" +
				h +
				'%"><span>' +
				(i === 3 ? pieces[j] + " " : i === 2 ? word(j) + " · " : "") +
				key +
				"</span></button>";
		}
		if (!i) {
			const total = small.matches ? 8 : 15,
				white = [0, 2, 4, 5, 7, 9, 11];
			for (let j = 0; j <= (total === 8 ? 12 : 24); j++) {
				const black = !white.includes(j % 12),
					x = white.filter((n) => n < j % 12).length + Math.floor(j / 12) * 7,
					w = 94.5 / total;
				add(
					j,
					2.75 + w * (x - (black ? 0.3 : 0)),
					18,
					w * (black ? 0.6 : 1),
					black ? 43 : 72,
					black ? "black" : "key",
				);
			}
		} else if (i === 2) {
			const dy = small.matches ? 9.9 : 1.07 * ratio;
			for (let j = 0; j < 6; j++)
				add(j, 0, 50 + (j - 3) * dy, 100, dy, "string");
		} else
			drums.forEach(([x, y, r], j) => {
				const w = r * Math.min(1, 1.29 / ratio, 0.755);
				add(
					j,
					100 * (x - w),
					100 * (y - w * ratio),
					200 * w,
					200 * w * ratio,
					"head",
				);
			});
		hits.innerHTML = html;
		if (i === 2 && !small.matches) {
			const w = stage.clientWidth,
				h = stage.clientHeight;
			buttonsForGuitar();
			function buttonsForGuitar() {
				Array.from(hits.children).forEach((b, j) => {
					const style = (b as HTMLElement).style;
					const left = 14 + j * 12;
					style.setProperty("--x", ((12 - left) * w) / 100 + "px");
					style.setProperty("--full", 0.73 * w + "px");
					style.setProperty("--h", 0.0107 * w + "px");
					style.setProperty("--y", -0.536 * h + (j - 3) * 0.0107 * w + "px");
					style.left = left + "%";
					style.top = "103%";
					style.width = "12%";
					style.height = "36px";
				});
			}
		}
		grand?.layout(Array.from(hits.querySelectorAll("button")));
		model?.build(i, i === 2 && small.matches);
	}
	new ResizeObserver(layout).observe(stage);
	new IntersectionObserver(
		async ([e], o) => {
			if (!e.isIntersecting) return;
			warm(i);
			if (!loaded) {
				loaded = true;
				try {
					if (createGrand) grand = createGrand($(".mesh"), fail);
					else {
						const shapes = await import("../src/models");
						drums = shapes.drums;
						model = shapes.studio($(".mesh"), fail);
					}
					layout();
				} catch {
					fail();
				}
			}
			o.disconnect();
		},
		{ rootMargin: createGrand ? "300px" : "130px" },
	).observe(stage);
	const buttons = () => Array.from(hits.children);
	function hit(j: number, id = "", duration = 0.68) {
		if (j < 0 || held.has(id)) return;
		const release = native
			? play(i, midi(j), 0, i === 0 && !id ? duration : 0)
			: can && !settings.muted
				? media(i, midi(j), () => {
						out.textContent = "Playback unavailable in this browser.";
					})
				: () => {};
		if (!native && !id && !i) {
			const cutoff = window.setTimeout(() => {
				release();
				timers.delete(cutoff);
			}, duration * 1000);
			timers.add(cutoff);
		}
		if (id && !i) held.set(id, release);
		if (grand && id) pressed.set(id, j);
		grand?.strike(j, !!id);
		model?.pulse(j);
		const b = buttons()[j];
		b?.classList.add("lit");
		clearTimeout(pending.get(j));
		pending.set(
			j,
			window.setTimeout(() => b?.classList.remove("lit"), 240),
		);
		out.textContent =
			word(j) + (can ? (settings.muted ? " · muted" : "") : " · visual only");
		response(j);
	}
	function lift(id: string) {
		const j = pressed.get(id);
		pressed.delete(id);
		if (j !== undefined && !Array.from(pressed.values()).includes(j))
			grand?.lift(j);
		const end = held.get(id);
		if (!end) return;
		if (
			document.querySelector("#pedal")?.getAttribute("aria-pressed") === "true"
		)
			released.add(end);
		else end();
		held.delete(id);
	}
	function stop() {
		pressed.clear();
		grand?.reset();
		onStop?.();
		released.clear();
		held.clear();
		drag.clear();
		for (const t of timers) clearTimeout(t);
		timers.clear();
		hush();
		stopMedia();
	}
	function phrase(seq: number[], pace: number) {
		stop();
		seq.forEach((j, k) => {
			if (!k) hit(j);
			else {
				const t = window.setTimeout(() => {
					hit(j);
					timers.delete(t);
				}, pace * k);
				timers.add(t);
			}
		});
	}
	const target = (el: Element | null) =>
		Number(el?.closest("button")?.dataset.j ?? -1);
	hits.onpointerdown = (e) => {
		const j = target(e.target as Element);
		if (j < 0 || e.button !== 0) return;
		e.preventDefault();
		hits.setPointerCapture(e.pointerId);
		drag.set(e.pointerId, j);
		hit(j, "p" + e.pointerId);
	};
	hits.onpointermove = (e) => {
		const k = drag.get(e.pointerId),
			j = target(document.elementFromPoint(e.clientX, e.clientY));
		if (k === undefined || j < 0 || j === k) return;
		lift("p" + e.pointerId);
		if (i === 2)
			for (let n = k + Math.sign(j - k); n !== j; n += Math.sign(j - k)) hit(n);
		drag.set(e.pointerId, j);
		hit(j, "p" + e.pointerId);
	};
	hits.onlostpointercapture =
		hits.onpointercancel =
		hits.onpointerup =
			(e) => {
				lift("p" + e.pointerId);
				drag.delete(e.pointerId);
			};
	hits.onclick = (e) => {
		if (!e.detail) hit(target(e.target as Element));
	};
	addEventListener("keydown", (e) => {
		if (
			dialog.open ||
			e.repeat ||
			e.metaKey ||
			e.ctrlKey ||
			e.altKey ||
			(e.target as Element)?.closest("input,select,textarea,[contenteditable]")
		)
			return;
		if (e.key === "Escape") {
			stop();
			$("nav").classList.remove("open");
			document
				.querySelector("#menu,#burger")
				?.setAttribute("aria-expanded", "false");
			return;
		}
		const rect = stage.getBoundingClientRect(),
			j = keys.indexOf(e.key.toLowerCase());
		if (
			!stage.inert &&
			rect.bottom > 50 &&
			rect.top < innerHeight &&
			j >= 0 &&
			j < hits.children.length
		) {
			e.preventDefault();
			hit(j, e.code);
		}
	});
	addEventListener("keyup", (e) => lift(e.code));
	addEventListener("blur", stop);
	addEventListener("pagehide", stop);
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) stop();
	});
	layout();
	return { hit, phrase, stop };
}
