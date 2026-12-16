export function grain() {
	const c = document.createElement("canvas");
	c.width = c.height = 142;
	const ctx = c.getContext("2d");
	if (!ctx) return;
	const data = ctx.createImageData(142, 142);
	for (let i = 0; i < data.data.length; i += 4) {
		const value = Math.random() < 0.5 ? 0 : 255;
		data.data.set([value, value, value, Math.random() * 29], i);
	}
	ctx.putImageData(data, 0, 0);
	document.documentElement.style.setProperty(
		"--paper",
		"url(" + c.toDataURL() + ")",
	);
}
