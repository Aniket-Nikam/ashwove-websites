import { Star, roots } from "./Garden";
import { Logo } from "./Logo";
const steps = [
	[
		"Listen",
		"We follow the paths people use today, from finding a page to making an enquiry.",
		"A map of pages, forms and tools to keep.",
	],
	[
		"Design",
		"We shape one important page around a visitor’s decision, then test the direction at phone and desktop sizes.",
		"A working design to review before the rest of the site changes.",
	],
	[
		"Build",
		"We rebuild the agreed pages in a private preview while your current site stays available.",
		"A staging site with content and integrations ready to test.",
	],
	[
		"Release",
		"We check old links, forms, keyboard access and performance. With your approval we switch over and verify the live pages.",
		"A checked release and a walkthrough for your team.",
	],
];
function Branch() {
	return (
		<svg
			className="specimen"
			viewBox="0 0 300 600"
			fill="none"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<defs>
				<linearGradient id="blade">
					<stop stopColor="#82c1ff" stopOpacity=".05" />
					<stop offset=".65" stopColor="#a0cdff" stopOpacity=".54" />
					<stop offset="1" stopColor="#effaff" stopOpacity=".2" />
				</linearGradient>
			</defs>
			<g stroke="#94bdff" strokeWidth=".72">
				{Array.from({ length: 18 }, (_, i) => i).map((i) => (
					<path
						key={22 + i * 15}
						opacity={0.26 + i / 42}
						d={
							"M150 500 Q" +
							(90 + 6 * i) +
							" 548 " +
							(22 + i * 15) +
							" " +
							(552 + 42 * Math.sin(i * 0.81))
						}
					/>
				))}
			</g>
			<path
				stroke="#a9c6ff"
				opacity=".38"
				strokeWidth="2"
				d="M150 540C65 380 253 300 139 100"
			/>
			<path
				className="sap"
				pathLength="1"
				d="M150 540C65 380 253 300 139 100"
			/>
			{Array.from({ length: 14 }, (_, i) => {
				const t = (i + 1) / 16,
					u = 1 - t;
				const x =
					u ** 3 * 150 +
					3 * u * u * t * 65 +
					3 * u * t * t * 253 +
					t ** 3 * 139;
				const y =
					u ** 3 * 540 +
					3 * u * u * t * 380 +
					3 * u * t * t * 300 +
					t ** 3 * 100;
				const side = i % 2 ? 1 : -1;
				return (
					<g
						key={x}
						transform={
							"translate(" +
							x +
							" " +
							y +
							") scale(" +
							side +
							" 1) rotate(" +
							(-8 + (i % 3) * 7) +
							")"
						}
					>
						<g
							style={{
								transform:
									"scale(clamp(0.1, calc(var(--growth,1) * 3.5 - " +
									i * 0.17 +
									"), 1))",
							}}
						>
							<path
								d="M0 0Q8 -77 109 -96Q91 -27 0 0Z"
								fill="url(#blade)"
								stroke="#b3d6ff99"
							/>
							{Array.from({ length: 12 }, (_, j) => j).map((j) => (
								<path
									key={10 + 7 * j}
									d={"M0 0 Q" + (10 + 7 * j) + " " + (-76 + 4 * j) + " 109 -96"}
									stroke="#c8e1ff8a"
									strokeWidth=".54"
								/>
							))}
						</g>
					</g>
				);
			})}
		</svg>
	);
}
// Four successive states of one shoot. Its footprint stays inside the title line.
function Shoot({ stage }: { stage: number }) {
	const end = [44, 69, 90, 101][stage];
	return (
		<svg className="shoot" aria-hidden="true" viewBox="0 0 136 64" fill="none">
			<g transform={"translate(" + (103 - end) + " 0)"}>
				<path
					d={"M0 52 Q" + end * 0.5 + " 52 " + end + " 28"}
					stroke="#a8cbff"
					strokeWidth="1"
					pathLength="1"
					className="twig"
				/>
				{Array.from({ length: stage }, (_, i) => {
					const x = end - 23 - i * 22;
					return (
						<g
							key={x}
							transform={
								"translate(" +
								x +
								" " +
								(52 - 24 * (x / end) ** 2) +
								") rotate(" +
								(i === 1 ? 42 : -45) +
								")"
							}
						>
							<g className="blade">
								<path
									d="M0 0Q8 -15 32 -10Q20 3 0 0"
									stroke="#aacdff"
									strokeWidth=".7"
									fill="#8cb8ff55"
								/>
								<path
									d="M0 0Q14 -8 32 -10M0 0Q12 -11 32 -10M0 0Q18 -3 32 -10"
									stroke="#daf0ff"
									strokeWidth=".55"
								/>
							</g>
						</g>
					);
				})}
				<g transform={"translate(" + end + " 28)"}>
					{stage === 3 ? (
						<image
							className="blossom"
							href="/night/sun.webp"
							width="64"
							height="64"
							x="-32"
							y="-30"
						/>
					) : (
						<g className="blade">
							{stage > 0 && (
								<path
									d="M0 0Q-6 -14 8 -21Q14 -8 0 0"
									fill="#a1bfff"
									stroke="#e3ecff"
								/>
							)}
							{stage === 2 && (
								<path
									d="M0 0Q10 -16 25 -9Q14 4 0 0"
									fill="#8cb8ff"
									stroke="#badfff"
								/>
							)}
							<ellipse
								cx="4"
								cy="-3"
								rx={4 + stage * 2}
								ry={3 + stage}
								transform="rotate(-32 4 -3)"
								fill="#ffcd71"
							/>
						</g>
					)}
				</g>
			</g>
		</svg>
	);
}
export function Studio() {
	return (
		<section id="studio" className="cultivate">
			<div className="eyebrow">Studio　/　How we work</div>
			<h2>A redesign with roots.</h2>
			<p>
				We keep the parts of your website people rely on and give the rest a new
				life.
			</p>
			<div className="herbarium">
				<div className="growing">
					<Branch />
					<img src="/night/sun.webp" alt="" />
				</div>
				{steps.map(([name, detail, outcome], i) => (
					<div className="phase" key={name}>
						<h3>
							<small>0{i + 1}</small>
							{name}
							<Shoot stage={i} />
						</h3>
						<p>{detail}</p>
						<details>
							<summary aria-label={name + " — What you receive"}>
								What you receive
							</summary>
							<p>{outcome}</p>
						</details>
					</div>
				))}
			</div>
		</section>
	);
}
export function Closing({ kept, study }: { kept: number[]; study: boolean }) {
	return (
		<footer className="harvest">
			<div className="bouquet" aria-hidden="true">
				<svg aria-hidden="true" viewBox="0 0 520 380" fill="none">
					{[
						"M260 380Q320 250 83 140",
						"M260 380Q160 250 280 65",
						"M260 380Q300 220 450 230",
					].map((d, i) => (
						<path
							key={d}
							d={d}
							stroke={kept.includes(i) ? "#ffcd71" : "#94affe88"}
							strokeWidth="2"
						/>
					))}
				</svg>
				{roots.map(([name], i) => (
					<div className="head" data-lit={kept.includes(i)} key={name}>
						{kept.includes(i) ? (
							<img
								src={i === 1 ? "/night/sun.webp" : "/night/moon.webp"}
								alt=""
							/>
						) : (
							<Star points={10} />
						)}
					</div>
				))}
			</div>
			<div>
				<div className="eyebrow">
					{study ? "Ashwove Studio" : "What carries forward"}
				</div>
				<h2>
					{study
						? "Your site, reimagined."
						: "A new life for an existing site."}
				</h2>
				{!study && (
					<p>
						{kept.length
							? "Keeping " +
								kept.map((i) => roots[i][0].toLowerCase()).join(" · ")
							: "We’ll decide what to keep together."}
					</p>
				)}
				<a href={study ? "/#start" : "#start"}>
					{study ? "Contact us" : "Return to your brief"} ↗
				</a>
			</div>
			<div className="signoff">
				<a href={study ? "/#top" : "#top"}>
					<Logo />
				</a>
				<a href={study ? "#work" : "#top"}>Back to top ↑</a>
			</div>
		</footer>
	);
}
