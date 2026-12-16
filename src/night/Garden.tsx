import { useState } from "react";

function Flower({ name }: { name: string }) {
	return (
		<img className={"bloom " + name} src={"/night/" + name + ".webp"} alt="" />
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
						{sequence(13).map((n) => (
							<path
								key={35 + n * 2.5}
								fill="none"
								stroke="#99d5ff85"
								strokeWidth=".5"
								d={
									"M0 0 Q" + (35 + n * 2.5) + " " + (-67 + n * 4.7) + " 143 -91"
								}
							/>
						))}
					</g>
				);
			})}
		</svg>
	);
}
export function Garden({
	kept,
	set,
}: {
	kept: number[];
	set: (v: number[]) => void;
}) {
	const [saved, save] = useState(false);
	const brief =
		"ASHWOVE / Redesign discovery notes\n\nPlease assess what can be preserved from my current website.\n" +
		roots
			.filter((_, i) => kept.includes(i))
			.map(([name, detail]) => name + " — " + detail)
			.join("\n") +
		"\n\nTo discuss: current URL, visitor goals, access, dependencies and scope.\nLocal draft only. Nothing sent.";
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
					Begin at the roots<span>↓</span>
				</a>
			</section>
			<section id="roots" className="roots">
				<div className="rootTitle">
					<div className="eyebrow">Discovery　 /　 Your redesign brief</div>
					<h2>
						What should
						<br />
						we keep?
					</h2>
					<p>
						Select what works today. Your choices carry into your brief. Save a
						copy on your device anytime.
					</p>
				</div>
				<div className="specimens">
					<svg
						className="branches"
						viewBox="0 0 160 300"
						preserveAspectRatio="none"
						aria-hidden="true"
					>
						{roots.map(([label], i) => (
							<g key={label} data-live={kept.includes(i)}>
								<path
									d={
										"M2 300 C 74 232 2 " +
										(45 + i * 90) +
										" 160 " +
										(30 + i * 94)
									}
								/>
							</g>
						))}
					</svg>
					{roots.map(([name, desc], i) => (
						<button
							type="button"
							key={name}
							aria-pressed={kept.includes(i)}
							onClick={() => {
								save(false);
								set(
									kept.includes(i) ? kept.filter((n) => i !== n) : [...kept, i],
								);
							}}
						>
							<Star points={9 + i * 5} />
							<span>
								{name}
								<small>{desc}</small>
							</span>
							<b>{kept.includes(i) ? "✓" : "+"}</b>
						</button>
					))}
					<div className="save">
						<a
							onClick={() => save(true)}
							download="Ashwove-discovery.txt"
							href={
								"data:text/plain;charset=utf-8," + encodeURIComponent(brief)
							}
						>
							Save notes (.txt) <span>↓</span>
						</a>
						<span aria-live="polite">
							{kept.length} selected ·{" "}
							{saved ? "Download requested" : "In your brief"}
						</span>
					</div>
				</div>
				<a className="toWork" href="#work">
					Explore selected work　↘
				</a>
			</section>
		</>
	);
}
