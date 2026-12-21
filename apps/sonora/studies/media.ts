// Alternate transport for browser ports without the Web Audio API.
const voices = new Set<HTMLAudioElement>();
function drum(n: number) {
	return new URL(`./c/kit/${n}.mp3`, import.meta.url).href;
}
export function stopMedia() {
	for (const a of voices) a.pause();
	voices.clear();
}
export function media(i: number, n: number, onError: () => void) {
	const ref = Math.round(n / 4) * 4;
	const a = new Audio(i === 3 ? drum(n) : "/notes/" + i + "-" + ref + ".mp3");
	a.volume = i === 3 ? 0.54 : 0.82;
	a.preservesPitch = false;
	if (i !== 3) a.playbackRate = 2 ** ((n - ref) / 12);
	const release = () => {
		a.pause();
		voices.delete(a);
	};
	if (voices.size >= 18) {
		const v = [...voices][0];
		v.pause();
		voices.delete(v);
	}
	voices.add(a);
	a.onended = release;
	a.play().catch((e) => {
		release();
		if (e.name !== "AbortError") onError();
	});
	return release;
}
