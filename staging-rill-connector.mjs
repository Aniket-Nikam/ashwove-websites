import WebSocket from "ws";
import { readFileSync } from "node:fs";
const secrets = JSON.parse(
	readFileSync(process.env.ASHWOVE_STAGING_SECRETS, "utf8"),
);
let stopping = false;
async function connect() {
	const ws = new WebSocket(
		"wss://ashwove-rill-staging.ashwovestudio.workers.dev/_origin/connect",
		{
			headers: {
				Authorization: secrets.STAGING_AUTH,
				"X-Ashwove-Origin": secrets.RILL_ORIGIN_KEY,
			},
			maxPayload: 20 * 1024 * 1024,
		},
	);
	const heartbeat = setInterval(() => {
		if (ws.readyState === WebSocket.OPEN) ws.send('{"heartbeat":true}');
	}, 20000);
	ws.on("open", () => console.log("Private school origin connected"));
	ws.on("message", async (bytes) => {
		let data;
		try {
			data = JSON.parse(bytes);
			if (
				!data.id ||
				typeof data.path !== "string" ||
				!data.path.startsWith("/") ||
				data.path.startsWith("//")
			)
				return;
			const response = await fetch("http://127.0.0.1:4336" + data.path, {
				method: data.method,
				headers: {
					...data.headers,
					"X-Ashwove-Origin": secrets.RILL_ORIGIN_KEY,
				},
				body:
					data.method === "POST" ? Buffer.from(data.body, "base64") : undefined,
				redirect: "manual",
				signal: AbortSignal.timeout(15000),
			});
			const body = await response.arrayBuffer();
			if (body.byteLength > 10 * 1024 * 1024) throw Error();
			ws.send(
				JSON.stringify({
					id: data.id,
					status: response.status,
					headers: Object.fromEntries(response.headers),
					body: Buffer.from(body).toString("base64"),
				}),
			);
		} catch {
			if (data?.id && ws.readyState === WebSocket.OPEN)
				ws.send(JSON.stringify({ id: data.id, status: 502, body: "" }));
		}
	});
	ws.on("error", () =>
		console.error("School connection unavailable; retrying"),
	);
	ws.on("close", () => {
		clearInterval(heartbeat);
		if (!stopping) setTimeout(connect, 5000);
	});
	process.once("SIGTERM", () => {
		stopping = true;
		ws.close();
	});
}
connect();
