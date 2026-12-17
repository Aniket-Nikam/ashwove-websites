// Interactive, founder-run only. Never import this file into the deployed Worker.
import { createServer } from "node:http";
import { randomBytes, createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

const [, , clientFile, output] = process.argv;
for (const file of [clientFile, output]) {
	if (
		!file ||
		!isAbsolute(file) ||
		resolve(file).toLowerCase().startsWith(process.cwd().toLowerCase())
	)
		throw Error(
			"Supply absolute paths for the desktop client and a NEW private output file outside this checkout.",
		);
}
const { installed } = JSON.parse(readFileSync(clientFile, "utf8"));
if (
	!installed?.client_id?.endsWith(".apps.googleusercontent.com") ||
	!installed.client_secret
)
	throw Error("Expected a Google desktop OAuth client");
const verifier = randomBytes(48).toString("base64url");
const state = randomBytes(32).toString("base64url");
const scope = "https://www.googleapis.com/auth/gmail.send";
const mailbox = "ashwovestudio@gmail.com";
let redirect,
	used = false;
const server = createServer(async (req, res) => {
	res.setHeader("Cache-Control", "no-store");
	res.setHeader("Referrer-Policy", "no-referrer");
	res.setHeader("Content-Type", "text/plain");
	const url = new URL(req.url, redirect);
	if (
		used ||
		req.method !== "GET" ||
		req.headers.host !== new URL(redirect).host ||
		url.origin + url.pathname !== redirect ||
		url.searchParams.get("state") !== state
	)
		return res.writeHead(400).end();
	used = true;
	try {
		const code = url.searchParams.get("code");
		if (!code) throw Error();
		const { client_id, client_secret } = installed;
		const result = await fetch("https://oauth2.googleapis.com/token", {
			method: "POST",
			redirect: "error",
			signal: AbortSignal.timeout(12000),
			body: new URLSearchParams({
				client_id,
				client_secret,
				code,
				redirect_uri: redirect,
				grant_type: "authorization_code",
				code_verifier: verifier,
			}),
		});
		if (!result.ok) throw Error();
		const token = await result.json();
		if (!token.refresh_token || token.scope !== scope) throw Error();
		writeFileSync(
			output,
			JSON.stringify({
				MAILBOX: mailbox,
				CLIENT_ID: client_id,
				CLIENT_SECRET: client_secret,
				REFRESH_TOKEN: token.refresh_token,
			}),
			{ flag: "wx", mode: 0o600 },
		);
		res.end(
			"Authorization saved privately. Close this tab. Inbox delivery still needs verification.",
		);
	} catch {
		process.exitCode = 1;
		res
			.writeHead(400)
			.end(
				"Authorization failed. Check the account, scope and private output path. Restart the helper.",
			);
	} finally {
		server.close();
	}
});
server.listen(0, "127.0.0.1", () => {
	redirect = "http://127.0.0.1:" + server.address().port + "/";
	const params = new URLSearchParams({
		client_id: installed.client_id,
		redirect_uri: redirect,
		response_type: "code",
		scope,
		state,
		access_type: "offline",
		prompt: "consent",
		login_hint: mailbox,
		code_challenge_method: "S256",
		code_challenge: createHash("sha256").update(verifier).digest("base64url"),
	});
	console.log(
		"Open locally and confirm " +
			mailbox +
			" only:\nhttps://accounts.google.com/o/oauth2/v2/auth?" +
			params,
	);
});
setTimeout(() => server.close(), 300000).unref();
