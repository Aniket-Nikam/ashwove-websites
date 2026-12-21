import { useState } from "react";
function Flower({ name }: { name: string }) {
	const src = "/night/" + name;
	return (
		<img
			className={"bloom " + name}
			src={src + ".webp"}
			srcSet={
				import.meta.env.VITE_PUBLIC_LAUNCH === "yes"
					? `${src}-640.webp 640w, ${src}.webp ${name === "sun" ? 1360 : 1100}w`
					: undefined
			}
			sizes="(max-width: 740px) 110vw, (max-width: 960px) 90vw, 65vw"
			fetchPriority={name === "sun" ? "high" : "auto"}
			alt=""
		/>
	);
}
const sequence = (size: number) => Array.from({ length: size }, (_, i) => i);
export function Star({ points = 19 }: { points?: number }) {
	return (
		<svg aria-hidden="true" viewBox="-25 -25 50 50" className="star">
			{sequence(points).map((i) => (
				<path
					key={(i * 360) / points}
					d="M-1.8 -7 Q-4 -23 0 -24 Q4 -23 1.8 -7 Z"
					transform={"rotate(" + (i * 360) / points + ")"}
					fill="currentColor"
				/>
			))}
		</svg>
	);
}
export const roots = [
	["Brand", "Your logo, voice and recognisable details"],
	["Content", "Pages, images and search-friendly addresses"],
	["Systems", "Your CMS, forms and existing integrations"],
];
function Fern({ side }: { side: string }) {
	return (
		<svg className={"fern " + side} aria-hidden="true" viewBox="0 0 300 640">
			<path
				d="M150 640Q40 322 193 4"
				stroke="#a2c7ff"
				strokeWidth="2"
				fill="none"
			/>
			{sequence(38).map((i) => {
				const v = i / 38,
					u = 1 - v;
				const x = 150 * u * u + 80 * u * v + 193 * v * v;
				const size = Math.sin(v * Math.PI) ** 0.76;
				const side = i % 2 ? 1 : -1;
				return (
					<g
						key={x}
						transform={
							"translate(" +
							x +
							" " +
							(640 - v * 636) +
							") scale(" +
							side * size +
							" " +
							size +
							") rotate(" +
							(-4 - i * 0.51) +
							")"
						}
					>
						<path
							d="M0 0Q36 -67 143 -91Q65 -10 0 0"
							fill="#8edaff35"
							stroke="#a0cbff"
							strokeWidth=".65"
						/>
						<path
							fill="none"
							stroke="#99d5ff85"
							strokeWidth=".5"
							d={sequence(13)
								.map(
									(n) =>
										"M0 0 Q" +
										(35 + n * 2.5) +
										" " +
										(-67 + n * 4.7) +
										" 143 -91",
								)
								.join(" ")}
						/>
					</g>
				);
			})}
		</svg>
	);
}
const services = [
	{
		name: "Site structure",
		project: "Little Rill",
		id: "little-rill",
		art: "l/garden-desktop",
		detail: "l/paper-bird",
		copy: "Parents can follow a school day through the garden or go straight to planning a visit.",
	},
	{
		name: "Visual design",
		project: "Vellum",
		id: "vellum",
		art: "v/13020889",
		detail: "v/15491629",
		copy: "Clients can compare nail colours in the salon mirror before choosing a finish.",
	},
	{
		name: "Development",
		project: "Frequency",
		id: "frequency",
		art: "f/print0",
		detail: "f/f01",
		copy: "The cassette reels follow the music, even when a listener skips ahead.",
	},
];

function Services() {
	const [selected, select] = useState(0);
	const current = services[selected];
	return (
		<section id="roots" className="services" aria-labelledby="serviceTitle">
			<h2 id="serviceTitle" className="eyebrow">
				Our redesign services
			</h2>
			<fieldset className="disciplines" aria-label="Choose a service">
				{services.map(({ name, id }, i) => (
					<button
						key={id}
						type="button"
						aria-pressed={selected === i}
						aria-controls="serviceExample"
						onClick={() => select(i)}
					>
						<Star points={9 + i * 4} />
						{name}
					</button>
				))}
			</fieldset>
			<div id="serviceExample" aria-live="polite" aria-atomic="true">
				<p>{current.copy}</p>
				<a href={"#" + current.id}>
					Explore {current.project}
					<Star points={16} />
				</a>
			</div>
			<div className="serviceFlower" aria-hidden="true">
				<svg viewBox="0 0 500 500" className="petalTrace" aria-hidden="true">
					<defs>
						<path
							id="servicePetals"
							d="M250 62 C314 -37 399 6 395 107 C503 96 532 193 437 250 C532 314 497 402 394 394 C401 495 310 531 250 437 C186 531 97 500 106 394 C3 404 -32 311 63 250 C-32 185 4 98 106 106 C94 -1 191 -28 250 62Z"
						/>
						<clipPath id="serviceCut" clipPathUnits="objectBoundingBox">
							<use href="#servicePetals" transform="scale(.002)" />
						</clipPath>
					</defs>
					<use
						href="#servicePetals"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.1"
						transform="rotate(-10 250 250) scale(1.04)"
						x="-10"
						y="-10"
					/>
					<use
						href="#servicePetals"
						fill="none"
						stroke="currentColor"
						opacity=".5"
						transform="rotate(11 250 250)"
					/>
				</svg>
				<div className="petalWindow" key={current.id}>
					<img
						loading="lazy"
						alt=""
						className={"serviceArt art-" + current.id}
						src={"/art/" + current.art + ".webp"}
					/>
				</div>
				<img
					loading="lazy"
					className={"serviceDetail detail-" + current.id}
					key={current.detail}
					src={"/art/" + current.detail + ".webp"}
					alt=""
				/>
			</div>
		</section>
	);
}

export function Garden() {
	return (
		<>
			<div className="habitat" aria-hidden="true">
				<svg
					aria-hidden="true"
					className="stems"
					viewBox="0 0 1440 1000"
					preserveAspectRatio="none"
				>
					<defs>
						<linearGradient id="vein">
							<stop stopColor="#9fcbff" />
							<stop offset="1" stopColor="#4457c9" />
						</linearGradient>
					</defs>
					<g fill="none" stroke="url(#vein)" strokeWidth="4">
						<path d="M-100 1200 Q460 1050 206 819 M1124 257 C1230 620 826 805 782 1230" />
					</g>
				</svg>
				<Flower name="moon" />
				<Flower name="sun" />
				<Fern side="north" />
				<Fern side="south" />
				<div className="dust">
					{sequence(80).map((i) => (
						<i
							key={(i * 61.17) % 100}
							style={{
								left: ((i * 61.17) % 100) + "%",
								top: ((i * i * 2.62) % 100) + "%",
								width: (i % 4) + 1 + "px",
							}}
						/>
					))}
				</div>
			</div>
			<section id="top" className="first">
				<div className="title">
					<div className="eyebrow">Independent website redesign studio</div>
					<h1>Ashwove</h1>
					<p>A new life for an existing site.</p>
				</div>
				<a className="descend" href="#roots">
					<Star points={12} />
					What we do
				</a>
			</section>
			<Services />
		</>
	);
}
