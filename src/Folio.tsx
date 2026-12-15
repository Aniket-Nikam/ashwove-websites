import { useLayoutEffect, useRef } from "react";
import { projects } from "./Work";
import "./folio.css";
export function Folio() {
	const root = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const lead = root.current;
		const stage = lead?.querySelector<HTMLElement>(".hero");
		const work = document.querySelector<HTMLElement>("#frequency");
		const art = work?.querySelector<HTMLElement>(".art");
		const sheet = lead?.querySelector<HTMLElement>(".concertina");
		if (!lead || !stage || !work || !art || !sheet) return;
		let pending = 0;
		let previous = "";
		const draw = () => {
			pending = 0;
			const height = stage.offsetHeight;
			const distance = lead.offsetHeight - height;
			const t =
				scrollY >= distance - 1
					? 1
					: Math.max(0, scrollY / Math.max(1, distance));
			const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
			const p = reduced ? 1 : t * t * (3 - 2 * t);
			const signature = [
				p,
				stage.offsetWidth,
				height,
				art.offsetWidth,
				art.offsetHeight,
				art.offsetTop,
				reduced,
			].join();
			if (previous === signature) return;
			previous = signature;
			lead.style.setProperty("--p", String(p));
			work.style.setProperty("--p", String(p));
			stage.inert = !reduced && p > 0.7;
			stage.querySelectorAll("a").forEach((a, n) => {
				a.inert = !reduced && ((n === 3 && p > 0.32) || (n > 0 && p > 0.58));
			});
			work.toggleAttribute("data-closed", t < 1);
			lead.toggleAttribute("data-settled", t >= 1 && !reduced);
			work.querySelectorAll("a").forEach((a) => {
				a.tabIndex = p < 0.55 ? -1 : 0;
			});
			const angle = (-7 * Math.PI) / 180,
				dx =
					(art.offsetWidth * (1 - Math.cos(angle)) +
						art.offsetHeight * Math.sin(angle)) /
					2,
				dy =
					(art.offsetHeight * (1 - Math.cos(angle)) -
						art.offsetWidth * Math.sin(angle)) /
					2;
			const x = dx + work.offsetLeft + art.offsetLeft - sheet.offsetLeft;
			const y =
				dy + work.offsetTop + art.offsetTop - distance - sheet.offsetTop;
			const q = reduced ? 0 : p;
			sheet.style.transform =
				"translate3d(" +
				x * q +
				"px," +
				y * q +
				"px,0) rotate(" +
				(-9 + 2 * q) +
				"deg)";
			sheet.style.setProperty(
				"--width",
				(sheet.offsetWidth / 3) * (1 - q) + art.offsetWidth * q + "px",
			);
			sheet.style.setProperty(
				"--height",
				sheet.offsetHeight * (1 - q) + art.offsetHeight * q + "px",
			);
		};
		function update() {
			if (!pending) pending = requestAnimationFrame(draw);
		}
		const ro = new ResizeObserver(update);
		ro.observe(lead);
		ro.observe(stage);
		ro.observe(work);
		ro.observe(art);
		draw();
		addEventListener("scroll", update);
		return () => {
			ro.disconnect();
			cancelAnimationFrame(pending);
			removeEventListener("scroll", update);
			work.removeAttribute("data-closed");
		};
	}, []);
	return (
		<div className="lead" ref={root}>
			<section className="hero">
				<div className="pitch">
					<h1>
						The art of
						<br />
						<em>redesign.</em>
					</h1>
					<p>We reshape existing websites around the people who use them.</p>
				</div>
				<div className="concertina">
					{projects.map((item, n) => (
						<a
							key={item.id}
							aria-label={"View " + item.name}
							href={"#" + item.id}
						>
							<div className="print">
								<img alt="" src={"/art/" + item.art + ".webp"} />
								<span>
									0{n + 1}　{item.name}
								</span>
							</div>
						</a>
					))}
				</div>
				<a className="scroll" href="#work">
					Selected work
				</a>
			</section>
		</div>
	);
}
