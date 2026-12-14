// Served only by the local adapters. No input or document content leaves the frame.
(() => {
	if (parent === window || !document.referrer) return;
	const origin = new URL(document.referrer).origin;
	if (
		![
			"http://127.0.0.1:4310",
			"http://localhost:5173",
			"http://127.0.0.1:5173",
		].includes(origin)
	)
		return;
	const target = { 4313: ".lift img", 4312: ".mirror", 4314: ".paper-theatre" }[
		location.port
	];
	if (location.port === "4313")
		addEventListener("message", (e) => {
			if (
				e.origin !== origin ||
				e.source !== parent ||
				e.data?.type !== "ash-deck"
			)
				return;
			const deck = document.querySelector(".lift img");
			if (deck) deck.style.visibility = e.data.hidden ? "hidden" : "";
		});
	const send = (type, rect) => parent.postMessage({ type, rect }, origin);
	addEventListener("keydown", (event) => {
		if (
			event.key === "Escape" &&
			!event.defaultPrevented &&
			!document.querySelector("dialog[open]")
		)
			send("ash-return");
	});
	async function prepare() {
		for (let n = 0; n < 120 && !document.querySelector(target); n++)
			await new Promise((r) => setTimeout(r, 25));
		const anchor = document.querySelector(target);
		if (location.pathname !== "/" || !anchor) return;
		try {
			if (location.port === "4314" && !anchor.dataset.ready)
				await new Promise((resolve) =>
					document.addEventListener("gardenready", resolve, { once: true }),
				);
			const critical = Array.from(document.images).filter((img) => {
				const b = img.getBoundingClientRect();
				return (
					img === anchor ||
					(b.width > 0 &&
						b.height > 0 &&
						b.bottom > 0 &&
						b.top < innerHeight &&
						getComputedStyle(img).visibility !== "hidden")
				);
			});
			await Promise.all([
				document.fonts.ready,
				...critical.map((img) => img.decode()),
			]);
			await new Promise((resolve) =>
				requestAnimationFrame(() => requestAnimationFrame(resolve)),
			);
			const { x, y, width, height } = anchor.getBoundingClientRect();
			send("ash-ready", [x, y, width, height]);
		} catch {
			send("ash-failed");
		}
	}
	if (document.readyState === "complete") prepare();
	else addEventListener("load", prepare, { once: true });
})();
