import { choreograph } from "./motion";
import {
	useLayoutEffect,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
export const projects = [
	{
		id: "frequency",
		name: "F–01 FREQUENCY",
		type: "Analogue audio",
		art: "f/f01",
		detail: "f/print0",
		alt: "Silver F–01 cassette player with orange tape",
		detailAlt: "Heat Signal cassette sleeve",
		intro:
			"A product you can play. Open the box, choose a tape and listen as the reels turn.",
		goal: "For listeners who miss the ritual of putting on a record, the product page doubles as a listening desk.",
		decision:
			"Orange sleeve graphics carry the choice of music from the design guide into the player. Pressing Play drives the reels from the actual playback clock. The waveform samples the sound as it plays.",
		result:
			"A product team can explain the controls and let a visitor try them before making a decision. The four sleeves link directly to their own tape selections.",
		tech: "HTML, CSS, JavaScript, native audio and Web Audio. Compact transport controls keep the desk usable on touch screens. Reduced motion skips the unpacking. Track credits are in the listening room.",
	},
	{
		id: "vellum",
		name: "VELLUM",
		type: "Beauty atelier",
		art: "v/13020889",
		detail: "v/15491629",
		alt: "Red manicure and matching lip colour reflected in the atelier mirror",
		detailAlt: "Crimson nail finish on champagne satin",
		intro:
			"A salon consultation starts at the mirror. Try a shade, change the finish and plan treatments together.",
		goal: "For salon visitors, a treatment name can be hard to picture. We start with the look a person wants to leave with.",
		decision:
			"Reflections move between portrait, bottle and sample. The Colour Atelier opens physical swatches into a fan. Touch or arrow keys bring a shade forward and announce its name.",
		result:
			"Clients can combine compatible services and see how removal changes the total time and cost. A brow treatment skips nail preferences. The plan is a demonstration and reserves no time.",
		tech: "React, TypeScript, GSAP and CSS. The swatch fan accepts a thumb slide or a tap. The plan stays in browser memory as visitors move through the consultation.",
	},
	{
		id: "little-rill",
		name: "Little Rill",
		type: "Kindergarten",
		art: "l/garden-desktop",
		detail: "l/stories",
		alt: "Children exploring the stream below a garden school",
		detailAlt: "Children reading together beneath a tree",
		intro:
			"An illustrated school day for curious families. Follow the garden path into programmes, learning spaces and a visit plan.",
		goal: "Families choosing a kindergarten need to imagine an ordinary morning. A paper garden gives children and adults a place to explore together.",
		decision:
			"The stream carries the eye from the children to the school. Turning storybook spreads shows the rhythm of the day. Families can also go straight to programme information or visit planning.",
		result:
			import.meta.env.VITE_RILL_DEMO === "yes"
				? "This separate demonstration preserves the original WordPress design. The sample visit planner simulates a request. There is no live WordPress administration or booking."
				: "School staff can maintain content in WordPress. The visit flow demonstrates how to collect an enquiry in a local test environment. It does not book a real school visit.",
		tech:
			import.meta.env.VITE_RILL_DEMO === "yes"
				? "Built originally in WordPress. This hosted demonstration uses static pages, the original artwork, CSS and JavaScript."
				: "A native PHP theme, WordPress blocks, MariaDB, CSS and JavaScript. A portrait garden keeps the stream and children in frame on phones. Island navigation gives parents a direct route through the story.",
	},
];
export const getStudy = () =>
	projects.find((p) => location.pathname === "/work/" + p.id);
export type Project = (typeof projects)[number];
const current = () =>
	projects.find(
		(p) =>
			location.hash === "#explore-" + p.id && (!getStudy() || p === getStudy()),
	);
export function Viewer() {
	const [project, set] = useState(current);
	const complete = useCallback(() => set(current()), []);
	const [version, restart] = useState(0);
	useEffect(() => {
		const sync = () => {
			const next = current();
			if (!next && document.querySelector("dialog[open]"))
				window.dispatchEvent(new Event("ash-history-exit"));
			else {
				if (next && document.querySelector("dialog[data-state=leaving]"))
					restart((v) => v + 1);
				set(next);
			}
		};
		addEventListener("hashchange", sync);
		return () => removeEventListener("hashchange", sync);
	}, []);
	return project ? (
		<Portal key={project.id + version} p={project} done={complete} />
	) : null;
}
function Portal({ p, done }: { p: Project; done: () => void }) {
	const ref = useRef<HTMLDialogElement>(null);
	const [state, status] = useState("loading");
	useEffect(() => {
		if (state === "open" || state === "error")
			ref.current
				?.querySelector<HTMLButtonElement>(
					state === "open" ? ".return" : ".failure button",
				)
				?.focus({ preventScroll: true });
	}, [state]);
	const [attempt, retry] = useState(0);
	const i = projects.indexOf(p);
	const configuredOrigin = [
		import.meta.env.VITE_FREQUENCY_ORIGIN,
		import.meta.env.VITE_VELLUM_ORIGIN,
		import.meta.env.VITE_RILL_ORIGIN,
	][i];
	const url =
		import.meta.env.VITE_PROJECT_COPIES === "yes"
			? new URL("/projects/" + p.id + "/", location.origin).href
			: configuredOrigin || "http://127.0.0.1:" + [4313, 4312, 4315][i] + "/";
	const close = useRef(() => {});
	useLayoutEffect(() => {
		const dialog = ref.current;
		const source = document.getElementById(p.id);
		if (!dialog || !source) return;
		const img = source.querySelector('[data-id="' + p.id + '"] img');
		if (!img) return;
		if (
			source.getBoundingClientRect().bottom < 120 ||
			source.getBoundingClientRect().top > innerHeight - 120
		)
			source.scrollIntoView({ block: "center", behavior: "instant" });
		const frame = dialog.querySelector<HTMLElement>(".aperture"),
			child = dialog.querySelector("iframe");
		if (!frame || !child) return;
		if (attempt)
			for (const item of source.querySelectorAll<HTMLImageElement>(
				'[data-id="' + p.id + '"] img',
			))
				if (item.complete && !item.naturalWidth) {
					const retryUrl = new URL(item.currentSrc || item.src);
					retryUrl.searchParams.set("retry", String(attempt));
					const portrait = item.closest("picture")?.querySelector("source");
					if (portrait && matchMedia(portrait.media).matches)
						portrait.srcset = retryUrl.href;
					else item.src = retryUrl.href;
				}

		const reduced = matchMedia("(prefers-reduced-motion: reduce)");
		let active: ReturnType<typeof choreograph> | undefined;
		let byHistory = false;
		const originY = scrollY;
		const originOffset = source.getBoundingClientRect().top;
		const originalWidth = innerWidth;
		const originX = scrollX;
		dialog.showModal();
		document.documentElement.classList.add("viewing");
		document.body.style.overflow = "hidden";
		let dead = false,
			closing = false,
			opened = false,
			loaded = false,
			ok = !!configuredOrigin || i === 2;
		const abort = new AbortController();
		reduced.addEventListener(
			"change",
			() => {
				if (reduced.matches) active?.finish();
			},
			{ signal: abort.signal },
		);
		// Settle onto live layout if geometry changes during a handoff.
		addEventListener("resize", () => active?.finish(), {
			signal: abort.signal,
		});
		// Move the selected scene from the first paint, even on a cold CMS load.
		const scene = source.querySelector<HTMLElement>(".scene");
		const lift =
			!reduced.matches && scene?.animate
				? scene.animate(
						[
							{ scale: "1" },
							{ scale: "1.065", offset: 0.48 },
							{ scale: "1.095" },
						],
						{
							duration: 3200,
							easing: "cubic-bezier(.18,.58,.33,1)",
							fill: "forwards",
						},
					)
				: null;
		abort.signal.addEventListener("abort", () => lift?.cancel(), {
			once: true,
		});
		reduced.addEventListener("change", () => lift?.cancel(), {
			signal: abort.signal,
		});
		// Decode only the selected transition artwork while its destination loads.
		for (const el of source.querySelectorAll<HTMLImageElement>(
			'[data-id="' + p.id + '"] img',
		)) {
			el.fetchPriority = "high";
			el.loading = "eager";
			void el.decode().catch(() => {});
		}
		let timeout = setTimeout(checkStall, 8500);
		const deadline = performance.now() + 25000;
		// Deferred scripts may still be downloading before the first frame message.
		// Check completed resources only in our own project document, with a hard cap.
		function checkStall() {
			if (dead || closing || opened) return;
			const remaining = deadline - performance.now();
			if (import.meta.env.VITE_PROJECT_COPIES === "yes" && remaining > 0) {
				const view = child?.contentDocument?.defaultView;
				if (view && view.location.pathname === new URL(url).pathname) {
					const clock = view.performance;
					const latest = clock
						.getEntriesByType("resource")
						.reduce(
							(end, entry) => Math.max(end, entry.startTime + entry.duration),
							0,
						);
					const grace = 8500 - (clock.now() - latest);
					if (latest > 0 && grace > 0) {
						timeout = setTimeout(checkStall, Math.min(grace, remaining));
						return;
					}
				}
			}
			fail();
		}
		function fail() {
			if (!dead && !closing && !opened) {
				dead = true;
				abort.abort();
				status("error");
			}
		}
		let generation = 0;
		let fade: Animation | undefined;
		let landmark = [0, 0, innerWidth, innerHeight];
		function show(live: boolean) {
			if (!live && source) {
				const top =
					originalWidth === innerWidth
						? originY
						: scrollY + source.getBoundingClientRect().top - originOffset;
				scrollTo({ left: originX, top, behavior: "instant" });
			}
			if (frame) frame.style.visibility = live ? "visible" : "hidden";
		}
		async function play(reverse: boolean) {
			const key = ++generation;
			fade?.cancel();
			active?.clear();
			const swap = () => show(!reverse);
			if (!dialog || reduced.matches || !dialog.animate) {
				swap();
				return;
			}
			try {
				if (!frame || !source) return;
				show(true);
				// A slow studio thumbnail must never block a verified live site.
				// With no usable source geometry, fade the real frame instead.
				if (
					!(img instanceof HTMLImageElement && img.complete && img.naturalWidth)
				) {
					child?.contentWindow?.postMessage(
						{ type: "ash-chrome", show: true },
						new URL(url).origin,
					);
					const transition = frame.animate([{ opacity: 0 }, { opacity: 1 }], {
						duration: 260,
						direction: reverse ? "reverse" : "normal",
						fill: "both",
					});
					fade = transition;
					try {
						await transition.finished;
						if (key === generation && !dead) swap();
					} finally {
						transition.cancel();
					}
					return;
				}
				active = choreograph(frame, source, i, landmark, reverse);
				lift?.pause();
				// Release the destination copy once its full area has cleared the mirror crop.
				if (!reverse) {
					const reveal = () => {
						if (dead || closing || key !== generation || !active?.playing())
							return;
						if (active.isLive())
							child?.contentWindow?.postMessage(
								{ type: "ash-chrome", copy: true },
								new URL(url).origin,
							);
						else requestAnimationFrame(reveal);
					};
					requestAnimationFrame(reveal);
				}
				await active.finished;
				if (key === generation && !dead) swap();
			} catch {
				if (key === generation && !dead) swap();
			} finally {
				lift?.cancel();
				if (key === generation) active?.clear();
			}
		}
		async function ready() {
			if (!ok || !loaded || dead || closing || opened) return;
			opened = true;
			clearTimeout(timeout);
			if (reduced.matches) lift?.cancel();
			status("entering");
			await play(false);
			if (frame && !closing && !dead) {
				child?.contentWindow?.postMessage(
					{ type: "ash-chrome", show: true },
					new URL(url).origin,
				);
				status("open");
			}
		}
		function receive(e: MessageEvent) {
			if (
				closing ||
				(dead && e.data?.type !== "ash-return") ||
				e.source !== child?.contentWindow ||
				e.origin !== new URL(url).origin
			)
				return;
			if (
				e.data?.type === "ash-bounds" &&
				Array.isArray(e.data.rect) &&
				e.data.rect.length === 4 &&
				e.data.rect.every(Number.isFinite)
			) {
				landmark = e.data.rect;
				return;
			}
			if (e.data?.type === "ash-return") {
				close.current();
				return;
			}
			// Reset the stall watchdog only on real project milestones.
			if (!opened && e.data?.type === "ash-progress") {
				clearTimeout(timeout);
				timeout = setTimeout(
					checkStall,
					Math.min(8500, deadline - performance.now()),
				);
				return;
			}
			if (e.data?.type === "ash-failed") {
				fail();
				return;
			}
			const r = e.data?.rect;
			if (
				e.data?.type !== "ash-ready" ||
				!Array.isArray(r) ||
				r.length !== 4 ||
				!r.every(Number.isFinite)
			)
				return;
			if (r[2] <= 0 || r[3] <= 0) return;
			if (opened) {
				child?.contentWindow?.postMessage(
					{ type: "ash-chrome", show: true },
					e.origin,
				);
				landmark = r;
				return;
			}
			landmark = r;
			loaded = true;
			ready();
		}
		function back() {
			byHistory = true;
			close.current();
		}
		addEventListener("message", receive);
		addEventListener("ash-history-exit", back);
		// Vellum reserves its GSAP introduction for unanchored visits.
		// The embedded mirror must already be in its settled pose when measured.
		if (
			import.meta.env.VITE_PRIVATE_PREVIEW === "yes" &&
			import.meta.env.VITE_RILL_DEMO === "yes"
		) {
			const target = "preview-" + crypto.randomUUID();
			if (!child.contentWindow) return fail();
			child.contentWindow.name = target;
			fetch("/_preview/" + p.id, {
				signal: abort.signal,
				headers: { "X-Ashwove-Preview": "frame" },
			})
				.then(async (r) => {
					if (!r.ok) return fail();
					const { proof } = await r.json();
					if (abort.signal.aborted || dead || closing) return;
					if (!/^\d{13}\.[a-f0-9]{64}$/.test(proof)) return fail();
					// Submit from the studio so the receiver sees the trusted referrer.
					const form = document.createElement("form");
					form.target = target;
					form.method = "post";
					form.action = new URL("/_session", url).href;
					const field = document.createElement("input");
					field.type = "hidden";
					field.name = "proof";
					field.value = proof;
					form.append(field);
					document.body.append(form);
					form.submit();
					form.remove();
				})
				.catch(fail);
		} else
			child.src =
				import.meta.env.VITE_PRIVATE_PREVIEW === "yes"
					? "/_preview/" + p.id
					: i === 1
						? new URL("#ashwove-entry", url).href
						: url;
		if (!ok)
			fetch("/ready/" + i + "?attempt=" + attempt, { signal: abort.signal })
				.then((r) => {
					if (!r.ok) return fail();
					ok = true;
					ready();
				})
				.catch(fail);
		close.current = () => {
			if (closing) return;
			closing = true;
			const finish = () => {
				if (!dialog.open || (dead && opened)) return;
				show(false);
				if (!byHistory)
					history.replaceState(
						{ ...history.state, work: p.id },
						"",
						location.pathname + (getStudy() ? "" : "#" + p.id),
					);
				dialog.close();
				done();
				source
					.querySelector<HTMLAnchorElement>(".action")
					?.focus({ preventScroll: true });
			};
			if (
				dead ||
				!opened ||
				reduced.matches ||
				!frame.animate ||
				frame.style.visibility !== "visible"
			)
				return finish();
			child.contentWindow?.postMessage(
				{ type: "ash-chrome", show: false },
				new URL(url).origin,
			);
			status("leaving");
			if (active?.playing()) {
				generation++;
				const interrupted = active;
				interrupted
					.rewind()
					.then(() => {
						if (!dead) {
							show(false);
							interrupted.clear();
							finish();
						}
					})
					.catch(() => {
						if (!dead) finish();
					});
			} else
				play(true).then(() => {
					if (!dead) finish();
				});
		};
		return () => {
			dead = true;
			clearTimeout(timeout);
			abort.abort();
			generation++;
			fade?.cancel();
			active?.clear();
			removeEventListener("message", receive);
			removeEventListener("ash-history-exit", back);
			document.body.style.overflow = "";
			document.documentElement.classList.remove("viewing");
			dialog.close();
		};
	}, [attempt, i, p, url, done, configuredOrigin]);
	return (
		<dialog
			ref={ref}
			aria-label={p.name}
			onCancel={(e) => {
				e.preventDefault();
				close.current();
			}}
			data-state={state}
			data-project={p.id}
		>
			<div className="aperture" key={attempt}>
				<iframe title={p.name} inert={state !== "open"} />
			</div>
			{state === "open" && (
				<div className="bar">
					<button
						className="return"
						aria-label="Back to Ashwove"
						type="button"
						onClick={() => close.current()}
					>
						<span className="seal">
							<img src="/night/retain.svg" alt="" />
						</span>
						<span className="label">
							<span>Back to</span>{" "}
							<img className="returnWord" src="/night/word.svg" alt="Ashwove" />
						</span>
					</button>
				</div>
			)}
			{(state === "loading" || state === "error") && (
				<div className="waiting">
					{state === "loading" && (
						<div
							className="bloomTrack"
							role="progressbar"
							aria-label={"Opening " + p.name}
						/>
					)}
					<span role="status">
						{state === "loading"
							? "Opening " + p.name
							: "Unable to load " + p.name}
					</span>
					<button type="button" onClick={() => close.current()}>
						Cancel
					</button>
				</div>
			)}
			{state === "error" && (
				<div className="failure" role="alert">
					{p.name} couldn’t open.{" "}
					<button
						type="button"
						onClick={() => {
							status("loading");
							retry(attempt + 1);
						}}
					>
						Retry
					</button>{" "}
					<a href={configuredOrigin || url}>Open directly</a>
				</div>
			)}
		</dialog>
	);
}
