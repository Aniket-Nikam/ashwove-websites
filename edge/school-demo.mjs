import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { packageSchool } from "./school-assets.mjs";
export async function schoolDemo(dir, studio) {
	mkdirSync(dir, { recursive: true });
	const shared = (await packageSchool(dir)).split(",");
	// Chromium can crash when swapping documents in the embedded WebGL
	// garden. Keep native page turns for standalone visitors and leave
	// the parent artwork transition and garden animation untouched.
	appendFileSync(
		dir + "/ash-arrival.js",
		`\nif (window !== top) {
  const navigationStyle = document.createElement("style");
  navigationStyle.textContent = "@view-transition { navigation: none }";
  document.head.append(navigationStyle);
}\n`,
	);
	const theme = "/wp-content/themes/little-rill/assets/";
	const local = "http://127.0.0.1:8091";
	const choices = [];
	for (const slug of [
		"",
		"about",
		"programmes",
		"learning-spaces",
		"plan-a-visit",
		"privacy",
	]) {
		const path = "/" + (slug ? slug + "/" : "");
		const r = await fetch(local + path, {
			redirect: "error",
			signal: AbortSignal.timeout(10000),
		});
		if (!r.ok) throw Error(path);
		let html = (await r.text())
			.replaceAll(local, "")
			.replace(/<meta name="generator"[^>]*>/gi, "")
			.replace(
				"A successful sample is recorded privately in this local demonstration.",
				"This simulation checks the choices without saving a visit request.",
			)
			.replace(/<link\b[^>]*(?:wp-json|api\.w\.org|shortlink)[^>]*>/gi, "")
			.replace(/<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/gi, "")
			.replace(
				/<input\b[^>]*name=["'](?:_wpnonce|_wp_http_referer|request_id)["'][^>]*>/gi,
				"",
			)
			.replaceAll("/wp-admin/admin-ajax.php", "/sample-visit")
			.replace(
				"</head>",
				'<script defer src="/ash-arrival.js" data-studio="' +
					studio +
					'" data-project="little-rill"></script></head>',
			);
		if (!slug) {
			html = html.replace(
				/<link rel="preload" as="image" href="\/wp-content\/uploads\/[^"]+"[^>]*>/g,
				"",
			);
			for (const file of shared)
				html = html.replaceAll(
					"/wp-content/uploads/2026/12/" + file,
					theme + "images/" + file,
				);
		}
		if (slug === "privacy")
			html = html.replace(
				/<div class="privacy-copy">[\s\S]*?<\/main>/,
				`<div class="privacy-copy"><h2>A fictional school</h2><p>Little Rill is an Ashwove Studio portfolio demonstration. It has no live WordPress administration, enrolment or booking service.</p><h2>The sample planner</h2><p>Choose only a programme and a time of day. Do not submit personal details. The demonstration checks the choices and returns a simulated result. It sends no email and saves no visit receipt.</p><h2>Hosting</h2><p>Cloudflare processes requests and connection details to serve and protect this demonstration. The private preview may use a temporary access cookie. Questions can be sent to ashwovestudio@gmail.com.</p><p><a href="/plan-a-visit/">Return to the sample planner</a></p></div></main>`,
			);
		if (slug === "plan-a-visit") {
			html = html
				.replace(
					/(<p[^>]*id="demo-note"[^>]*>)[^<]+/,
					"$1Simulation only. No booking, email or receipt. No live WordPress administration.",
				)
				.replace("</head>", '<script defer src="/planner.js"></script></head>');
			const select =
				html.match(/<select[^>]+id="programme"[\s\S]*?<\/select>/)?.[0] || "";
			for (const m of select.matchAll(/<option value="([^"]+)"/g))
				choices.push(m[1].replaceAll("&#8217;", "’").replaceAll("&amp;", "&"));
		}
		if (
			!html.includes("<main") ||
			/localhost|127\.0\.0\.1|\/wp-admin|wp-json|_wpnonce|request_id|wp-login|\/var\/|<\?php|<script(?![^>]*\bsrc=)/i.test(
				html,
			)
		)
			throw Error("Unexpected dynamic content " + path);
		const sub = dir + (slug ? "/" + slug : "");
		mkdirSync(sub, { recursive: true });
		writeFileSync(sub + "/index.html", html);
	}
	if (!choices.length) throw Error("No planner presets");
	writeFileSync(
		dir + "/planner.js",
		`const programme=document.querySelector("#programme");const preset=new URL(location.href).searchParams.get("programme");if(programme&&preset&&[...programme.options].some(o=>o.value===preset)){programme.value=preset;programme.dispatchEvent(new Event("change",{bubbles:true}))}`,
	);
	writeFileSync(dir + "/404.html", "Page unavailable");
	writeFileSync(
		dir + "/_headers",
		`/*
  Content-Security-Policy: default-src 'self'; frame-ancestors ${studio}; object-src 'none'; base-uri 'none'; form-action 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex
`,
	);
	return choices;
}
