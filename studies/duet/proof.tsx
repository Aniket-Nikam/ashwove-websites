import { useLayoutEffect, useRef, useState } from "react";
import { calculate, offers, care, money } from "../../src/catalog";
import { Portfolio } from "./main";
export function Screen({
	src,
	artwork = false,
	focus = 50,
}: {
	src: string;
	artwork?: boolean;
	focus?: number;
}) {
	const ref = useRef<HTMLCanvasElement>(null);
	const redraw = useRef<() => void>(() => {});
	const position = useRef(focus);
	useLayoutEffect(() => {
		position.current = focus;
		redraw.current();
	}, [focus]);
	useLayoutEffect(() => {
		const c = ref.current;
		const ctx = c?.getContext("2d");
		if (!ctx || !c) return;
		const source = new Image();
		let alive = true,
			frame = 0;
		const sample = document.createElement("canvas");
		const pixels = sample.getContext("2d", { willReadFrequently: true });
		if (!pixels) return;
		function measure() {
			if (!alive || !pixels || !c || !ctx || !source.naturalWidth) return;
			const w = c.clientWidth,
				h = c.clientHeight,
				scale = Math.min(2, devicePixelRatio);
			if (!w || !h) return;
			c.width = w * scale;
			c.height = h * scale;
			ctx.scale(scale, scale);
			const step = artwork ? 6 : Math.max(3.8, w / 230);
			const cols = Math.ceil(w / step),
				rows = Math.ceil(h / step);
			sample.width = cols;
			sample.height = rows;
			const { naturalWidth: sw, naturalHeight: sh } = source;
			const rw = artwork ? sw : sw * (w > 700 ? 0.343 : 0.284),
				rh = (rw * h) / w;
			const x = artwork ? 0 : 0.544 * sw - rw / 2,
				y = artwork ? 0 : 0.292 * sh - rh / 2;
			pixels.fillStyle = "white";
			pixels.fillRect(0, 0, cols, rows);
			pixels.drawImage(source, x, y, rw, artwork ? sh : rh, 0, 0, cols, rows);
			const data = pixels.getImageData(0, 0, cols, rows).data;
			const ink = new Path2D();
			for (let j = 0; j < rows; j++)
				for (let i = 0; i < cols; i++) {
					const k = (j * cols + i) * 4;
					const v =
						(data[k] * 0.31 + data[k + 1] * 0.6 + data[k + 2] * 0.09) / 255;
					const edge = artwork
						? 1
						: Math.pow(
								Math.max(0, 1 - Math.pow(Math.abs((j / rows - 0.5) * 2), 2.2)),
								1.6,
							);
					const r =
						step * 0.735 * Math.pow(Math.max(0, 1.02 - v * 1.15), 1.13) * edge;
					const px = (i + 0.5 * (j % 2)) * step,
						py = j * step;
					if (r > 0.18) {
						ink.moveTo(px + r, py);
						ink.arc(px, py, r, 0, Math.PI * 2);
					}
				}
			// Pull an optical strip through the continuous ink field.
			const base = document.createElement("canvas");
			base.width = c.width;
			base.height = c.height;
			ctx.fillStyle = "#20131a";
			ctx.fill(ink);
			base.getContext("2d")?.drawImage(c, 0, 0);
			const draw = () => {
				ctx.clearRect(0, 0, w, h);
				ctx.drawImage(base, 0, 0, w, h);
				if (!artwork) {
					const f = position.current / 100;
					ctx.save();
					ctx.beginPath();
					// A tilted plane of sharp focus dissolves into the printed dots.
					// The live lens follows the same grid as the surrounding print.
					const width = Math.max(92, w * 0.19);
					for (let j = 0; j < rows; j++) {
						const t = j / rows,
							mid = w * f + h * 0.13 * (0.5 - t);
						for (
							let i = -Math.ceil(width / step);
							i <= Math.ceil(width / step);
							i++
						) {
							const distance =
								Math.pow((i * step) / width, 2) + Math.pow((t - 0.5) * 2.95, 2);
							const radius =
								step * Math.min(0.82, Math.max(0, 1 - distance) * 1.38);
							if (radius < 0.15) continue;
							const center = mid + i * step + (j % 2) * step * 0.5;
							ctx.moveTo(center + radius, j * step);
							ctx.arc(center, j * step, radius, 0, Math.PI * 2);
						}
					}
					ctx.clip();
					ctx.drawImage(source, x, y, rw, rh, 0, 0, w, h);
					ctx.restore();
				}
			};
			redraw.current = () => {
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(draw);
			};
			draw();
		}
		const ro = new ResizeObserver(measure);
		source.onload = () => {
			ro.observe(c);
			measure();
		};
		source.src = src;
		return () => {
			alive = false;
			cancelAnimationFrame(frame);
			ro.disconnect();
		};
	}, [src, artwork]);
	return <canvas ref={ref} />;
}
const levels = ["home", "starter", "pro", "advanced"];
export function Proof() {
	const [focus, change] = useState(52);
	const [scope, set] = useState(1);
	const [support, toggle] = useState(false);
	const id = levels[scope];
	const offer = offers[id],
		cost = calculate(id, [], support);
	return (
		<>
			<header>
				<a href="#top" aria-label="Ashwove home">
					<i className="pressmark" />
					Ashwove
				</a>
				<nav>
					<a href="#work">Work</a>
					<a href="#rates">Fees</a>
				</nav>
				<a href="http://127.0.0.1:4310/#start" target="_blank" rel="noreferrer">
					Start a project ↗
				</a>
			</header>
			<section id="top" className="poster">
				<h1 aria-label="Ashwove">
					<span>ASH</span>
					<span>WOVE</span>
				</h1>
				<div
					className="eye"
					role="img"
					aria-label="A halftone portrait with one eye in sharp focus"
				>
					<Screen src="/art/v/13020889.webp" focus={focus} />
				</div>
				<p>
					We redesign
					<br />
					existing websites.
				</p>
				<label>
					<span>Shift focus</span>
					<input
						aria-label="Shift focus over the portrait"
						type="range"
						min="4"
						max="96"
						value={focus}
						onChange={(e) => change(Number(e.target.value))}
					/>
				</label>
				<a href="#work" className="down">
					Selected work ↓
				</a>
			</section>
			<Portfolio />
			<section id="rates" className="rates">
				<h2>Redesign estimate</h2>
				<span aria-hidden="true" className="folioCount" key={scope}>
					{[1, 4, 8, 12][scope]}
				</span>
				<div className="pick">
					<label>
						Redesign{" "}
						<span className="selector">
							<span>
								{
									[
										"my homepage",
										"up to 4 pages",
										"up to 8 pages",
										"up to 12 pages",
									][scope]
								}{" "}
								↘
							</span>
							<select
								aria-label="Redesign scope"
								value={scope}
								onChange={(e) => set(+e.target.value)}
							>
								{[
									"my homepage",
									"up to 4 pages",
									"up to 8 pages",
									"up to 12 pages",
								].map((s, i) => (
									<option value={i} key={s}>
										{s}
									</option>
								))}
							</select>
						</span>
					</label>
					<button
						type="button"
						aria-pressed={support}
						onClick={() => toggle(!support)}
					>
						<b>{support ? "✓" : "+"}</b> Optional Care · {money(care.price)}
						/month
					</button>
				</div>
				<div className="amount" aria-live="polite">
					<strong key={scope} data-amount={cost.once.replace("From ", "")}>
						<small>{scope === 3 ? "From" : ""}</small>
						{cost.once.replace("From ", "")}
					</strong>
					<p>
						USD　/　{offer.name}
						{support ? "　+ " + cost.monthly : ""}
					</p>
				</div>
				<div className="terms">
					<p>{offer.terms}</p>
					{support && <p>{care.terms}</p>}
					<a
						href="http://127.0.0.1:4310/#services"
						target="_blank"
						rel="noreferrer"
					>
						Read all terms ↗
					</a>
				</div>
				<a href="#top" className="return">
					Top ↑
				</a>
			</section>
		</>
	);
}
