import {
	readFileSync,
	writeFileSync,
	readdirSync,
	mkdirSync,
	copyFileSync,
} from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

// Use only the approved public static artifacts. Never include worker configs or private previews.
export async function projects(
	out,
	source,
	origin = "https://ashwove.netlify.app",
) {
	if (!/^candidate\/\d+$/.test(source))
		throw Error("Expected a public portfolio bundle");
	for (const id of ["frequency", "vellum", "little-rill"]) {
		const dir = join(source, id === "little-rill" ? "rill" : id);
		const base = "/projects/" + id + "/";
		const root = out + base;
		const studio = 'data-studio="https://ashwove.netlify.app"';
		if (!readFileSync(join(dir, "index.html"), "utf8").includes(studio))
			throw Error("Wrong portfolio build");
		for (const item of readdirSync(dir, {
			recursive: true,
			withFileTypes: true,
		})) {
			const file = join(item.parentPath, item.name);
			const rel = file.slice(dir.length + 1);
			const to = join(root, rel);
			if (item.isDirectory()) {
				mkdirSync(to, { recursive: true });
				continue;
			}
			if (item.name === "_headers") continue;
			if (
				!item.isFile() ||
				!/[.](html|css|js|webp|svg|jpg|png|woff2?|ico|mp3|txt|md)$/i.test(
					item.name,
				)
			)
				throw Error("Unexpected asset " + rel);
			mkdirSync(root, { recursive: true });
			if (/^(ash-)?arrival.js$/.test(rel)) {
				// Keep Little Rill's embedded WebGL navigation safeguard from school-demo.mjs.
				const original = readFileSync(file, "utf8");
				const extra = original.slice(original.lastIndexOf("})();") + 5);
				if (id === "little-rill" && !extra.includes("navigation: none"))
					throw Error("Missing school navigation guard");
				writeFileSync(to, readFileSync("public/arrival.js", "utf8") + extra);
				continue;
			}
			if (/\.(html|css|js)$/.test(item.name)) {
				let s = readFileSync(file, "utf8");
				if (item.name.endsWith(".html")) {
					s = s
						.replaceAll(
							studio,
							'data-studio="' + origin + '" data-home="' + base + '"',
						)
						.replace(
							/(\b(?:href|src|poster|action|data-visit-endpoint)=["'])\/(?!\/)/g,
							"$1" + base,
						)
						.replace(/url\(\/(?!\/)/g, "url(" + base);
				}
				if (id === "little-rill" && rel === "index.html") {
					// Keep relative image and font URLs by placing the combined sheet beside its originals.
					const theme = "wp-content/themes/little-rill/assets/";
					// Start the garden runtime alongside the stage instead of after the entire page.
					const scripts = [
						...s.matchAll(
							/<script [^>]*src="([^"]+(?:ash-arrival|garden-scene|site|giraffe-scrollbar)\.js[^"]*)"/g,
						),
					];
					s = s.replace(
						"<head>",
						"<head>" +
							scripts
								.map(
									([, src]) =>
										'<link rel="preload" as="script" href="' + src + '">',
								)
								.join(""),
					);
					const links = [
						...s.matchAll(
							/<link rel='stylesheet' [^>]*href='[^']+\/([\w-]+\.css)\?ver=\d+' media='all' \/>/g,
						),
					];
					if (links.length === 9) {
						const css = links
							.map(([, name]) => readFileSync(join(dir, theme, name), "utf8"))
							.join("\n");
						mkdirSync(join(root, theme), { recursive: true });
						writeFileSync(join(root, theme, "garden-bundle.css"), css);
						for (const [i, [link]] of links.entries())
							s = s.replace(
								link,
								i === 0
									? '<link rel="stylesheet" href="' +
											base +
											theme +
											'garden-bundle.css">'
									: "",
							);
					}
				}
				if (id === "frequency" && item.name === "app.js")
					s = s.replaceAll("'/", "'" + base);
				if (id === "vellum") {
					if (item.name.endsWith(".css"))
						s = s.replace(
							/url\((["']?)\/(?=assets\/|\d+\.webp)/g,
							"url($1" + base,
						);
					// Scope the router, logo links and photo sources without changing library internals.
					if (item.name.endsWith(".js"))
						s = s
							.replace(
								/"\/(?=(?:appointments|treatments|colour-atelier|studio|\d+\.webp)")/g,
								'"' + base,
							)
							.replaceAll(
								'["/","' + base + 'treatments"',
								'["' + base + '","' + base + 'treatments"',
							)
							.replaceAll('src:"/"', 'src:"' + base + '"')
							.replaceAll('.src="/"', '.src="' + base + '"')
							.replace(
								/(className:"logo",href:\w+\()"\/"/g,
								'$1"' + base + '"',
							);
				}
				writeFileSync(to, s);
			} else if (/^(f01|13020889|15491629)\.webp$/.test(rel)) {
				await sharp(file)
					.resize({
						width: id === "frequency" ? 1600 : 1280,
						withoutEnlargement: true,
					})
					.webp({ quality: 88, alphaQuality: 100 })
					.toFile(to);
			} else copyFileSync(file, to);
		}
	}
	const headers = out + "/_headers";
	writeFileSync(
		headers,
		readFileSync(headers, "utf8").replace(
			/frame-src [^\n]+/,
			"frame-src 'self'",
		) + "\n/projects/*\n  X-Robots-Tag: noindex\n",
	);
}
