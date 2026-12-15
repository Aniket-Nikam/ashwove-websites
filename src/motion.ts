// Only the opaque travelling surface moves. Neither document is cloned or transformed.
export function choreograph(
	stage: HTMLElement,
	index: number,
	returning: boolean,
	swap: () => void,
) {
	const panels = Array.from(stage.querySelectorAll<HTMLElement>(".piece"));
	const sign = returning ? -1 : 1;
	let disposed = false;
	const running = new Set<Animation>();
	async function pass(cover: boolean) {
		const jobs = panels.map(async (panel, n) => {
			const side = n ? 1 : -1;
			const axis = index === 1 ? "X" : "Y";
			const resting = index === 0 ? side * 104 : sign * [0, 107, 105][index];
			const pose = (offset: number) => ({
				visibility: "visible",
				transform: "translate" + axis + "(" + offset + "%)",
			});
			const a = panel.animate(
				cover
					? [pose(resting), pose(0)]
					: [pose(0), pose(index === 0 ? resting : -resting)],
				{
					duration:
						(cover ? [390, 460, 490] : [490, 565, 580])[index] *
						(returning ? 0.88 : 1),
					delay: index === 0 ? (returning ? 1 - n : n) * 42 : 0,
					easing: cover
						? "cubic-bezier(.54,.03,.24,1)"
						: "cubic-bezier(.58,0,.16,1)",
					fill: "both",
				},
			);
			running.add(a);
			await a.finished;
		});
		await Promise.all(jobs);
	}
	async function run() {
		await pass(true);
		if (disposed) return;
		swap();
		await pass(false);
	}
	return {
		finished: run(),
		clear() {
			disposed = true;
			for (const a of running) a.cancel();
		},
	};
}
