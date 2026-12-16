// Single-stroke custom lettering. The doubled diagonal in A returns in the favicon.
export function Wordmark() {
	return (
		<svg
			className="wordmark"
			viewBox="0 0 450 88"
			role="img"
			aria-label="Ashwove"
		>
			<title>Ashwove</title>
			<path fill="var(--flash)" d="M0 82 31 5H45L14 82Z" />
			<g fill="none" stroke="currentColor" strokeWidth="12">
				<path d="M25 82 53 13 82 82M39 60H72" />
				<path d="M134 43C131 22 94 22 94 40C94 57 134 48 134 67C134 86 92 85 91 63M151 4V82M151 54C151 22 193 19 193 48V82" />
				<path strokeLinejoin="bevel" d="M205 27 221 80 240 29 258 80 275 27" />
				<circle cx="308" cy="54" r="26" />
				<path d="M341 27 362 79H365L386 27M397 53H443C443 19 395 19 395 54C395 83 429 88 441 68" />
			</g>
		</svg>
	);
}
