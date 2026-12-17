function failed() {
	const el = document.getElementById("root");
	if (el && !el.hasChildNodes())
		el.innerHTML =
			'<p role="alert">The studio could not load. <a style="color:#ffcd71" href="">Try again</a></p>';
}
addEventListener(
	"error",
	(event) => {
		if (event.target instanceof HTMLScriptElement) failed();
	},
	true,
);
setTimeout(failed, 8000);
