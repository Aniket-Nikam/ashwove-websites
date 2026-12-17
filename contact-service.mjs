// Run behind a same-host TLS proxy which overwrites X-Real-IP.
import { createServer } from "node:http";
import { isIP } from "node:net";
import { isAbsolute } from "node:path";
import { openInbox, receive } from "./inbox.mjs";
const {
	ASHWOVE_SITE_ORIGIN: origin,
	ASHWOVE_INBOX_DIR: dir,
	PORT,
} = process.env;
if (
	!origin?.startsWith("https://") ||
	new URL(origin).origin !== origin ||
	!dir ||
	!isAbsolute(dir) ||
	!Number.isInteger(Number(PORT)) ||
	Number(PORT) < 1 ||
	Number(PORT) > 65535
)
	throw Error(
		"Configure HTTPS origin, absolute private storage directory and loopback PORT",
	);
const submit = receive(openInbox(), origin);
createServer({ requestTimeout: 15000, headersTimeout: 10000 }, (req, res) => {
	if (req.url !== "/") return res.writeHead(404).end();
	const ip = req.headers["x-real-ip"];
	if (!ip || !isIP(ip)) return res.writeHead(403).end();
	return submit(req, res, ip);
}).listen(Number(PORT), "127.0.0.1");
