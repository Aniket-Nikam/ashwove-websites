export const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
export const nameOf = (n: number) =>
	["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"][n % 12] +
	(Math.floor(n / 12) - 1);
export const settings = {
	drive: false,
	tone: 60,
	gain: 75,
	volume: 65,
	muted: false,
};
let ctx: AudioContext, master: GainNode, mix: DynamicsCompressorNode;
const bank = new Map<string, AudioBuffer>(),
	pending = new Set<string>();
const voices = new Set<{ stop: (time?: number) => void }>();
export function volume() {
	if (master)
		master.gain.setTargetAtTime(
			settings.muted ? 0 : settings.volume / 140,
			ctx.currentTime,
			0.012,
		);
}
export function unlock() {
	if (!ctx) {
		ctx = new AudioContext({ latencyHint: "interactive" });
		master = ctx.createGain();
		mix = ctx.createDynamicsCompressor();
		mix.threshold.value = -15;
		mix.ratio.value = 10;
		mix.attack.value = 0.002;
		mix.release.value = 0.19;
		mix.connect(master).connect(ctx.destination);
		volume();
	}
	if (ctx.state !== "running") void ctx.resume();
	return ctx;
}
export function warm(i: number) {
	if (i === 3 || typeof OfflineAudioContext === "undefined") return;
	for (let m = i ? 40 : 48; m <= (i ? 72 : 84); m += 4) {
		const id = `${i}-${m}`;
		if (bank.has(id) || pending.has(id)) continue;
		pending.add(id);
		fetch(`/notes/${id}.mp3`)
			.then((r) => r.arrayBuffer())
			.then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b))
			.then((b) => bank.set(id, b))
			.catch(() => console.warn("Using synthesized voice", id))
			.finally(() => pending.delete(id));
	}
}
export function hush() {
	for (const v of voices) v.stop();
	voices.clear();
}
export function play(
	i: number,
	n: number,
	delay = 0,
	duration = 0,
	drive = settings.drive,
) {
	if (typeof AudioContext === "undefined") return () => {};
	const c = unlock(),
		t = c.currentTime + delay,
		env = c.createGain();
	let out: AudioNode = env;
	if (i === 2) {
		const filter = c.createBiquadFilter();
		filter.frequency.value = 500 + settings.tone * 72;
		if (drive) {
			const dist = c.createWaveShaper();
			dist.curve = Float32Array.from(
				{ length: 1025 },
				(_, j) => 0.36 * Math.tanh((j / 512 - 1) * 23),
			);
			dist.oversample = "2x";
			out = out.connect(dist);
		}
		const amp = c.createGain();
		amp.gain.value = settings.gain / 100;
		out = out.connect(filter).connect(amp);
	}
	out.connect(mix);
	const src = c.createBufferSource(),
		base = Math.round(n / 4) * 4;
	const sample = bank.get(`${i}-${base}`);
	if (sample) {
		src.buffer = sample;
		src.playbackRate.value = 2 ** ((n - base) / 12);
	} else {
		const id = `s${i}-${n}`;
		if (!bank.has(id)) {
			const b = c.createBuffer(1, 44100 * (i === 3 ? 2 : 3), 44100),
				a = b.getChannelData(0);
			let last = 0;
			for (let j = 0; j < a.length; j++) {
				const s = j / 44100,
					noise = Math.random() * 2 - 1;
				if (i === 3) {
					const f = [52, 180, 540, 145, 92, 440, 690][n],
						tau = [0.22, 0.14, 0.043, 0.24, 0.32, 0.66, 0.42][n];
					const metal = n === 2 || n > 4;
					const body = Math.sin(
						6.283 * f * (s + 0.021 * (1 - Math.exp(-s * 90))),
					);
					a[j] =
						Math.exp(-s / tau) *
						(metal
							? 0.29 * (noise - last) + 0.09 * Math.sin(6.28 * f * 6.43 * s)
							: 0.75 * body +
								(n === 1 ? 0.91 : 0.12) *
									noise *
									Math.exp(-s * (n === 1 ? 1 : 75)));
					last = noise;
				} else {
					const p = 6.2831853 * hz(n) * s;
					a[j] =
						(0.56 * Math.sin(p) +
							0.24 * Math.sin(2.001 * p) * Math.exp(-3 * s) +
							(i ? 0.16 : 0.07) * Math.sin(3.002 * p) +
							0.1 * noise * Math.exp(-100 * s)) *
						Math.exp(-(i === 1 ? 2.4 : 1.55) * s);
				}
			}
			bank.set(id, b);
		}
		src.buffer = bank.get(id) ?? null;
	}
	env.gain.setValueAtTime(0, t);
	env.gain.linearRampToValueAtTime(sample ? 1.85 : 0.4, t + 0.003);
	src.connect(env);
	src.start(t);
	const v = {
		stop: (time = c.currentTime) => {
			const end = Math.max(time, c.currentTime);
			env.gain.cancelScheduledValues(end);
			env.gain.setTargetAtTime(0, end, 0.035);
			src.stop(end + 0.18);
		},
	};
	src.onended = () => {
		voices.delete(v);
		out.disconnect();
		env.disconnect();
	};
	if (voices.size >= 32) {
		const old = voices.values().next().value;
		if (old) {
			old.stop();
			voices.delete(old);
		}
	}
	voices.add(v);
	if (duration) v.stop(t + duration);
	return () => v.stop();
}
