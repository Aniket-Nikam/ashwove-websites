// Temporary private QA relay. The origin initiates the only network connection.
export class SchoolBridge {
	constructor(ctx) {
		this.ctx = ctx;
		this.pending = new Map();
	}
	async fetch(request) {
		const path = new URL(request.url).pathname;
		if (path === "/_origin/connect") {
			const pair = new WebSocketPair();
			for (const old of this.ctx.getWebSockets())
				old.close(1000, "Reconnected");
			this.ctx.acceptWebSocket(pair[1]);
			return new Response(null, { status: 101, webSocket: pair[0] });
		}
		const socket = this.ctx.getWebSockets()[0];
		if (!socket) return new Response("School preview offline", { status: 503 });
		if (this.pending.size >= 64)
			return new Response("Preview busy", { status: 503 });
		const body = await request.arrayBuffer();
		if (body.byteLength > 8192) return new Response(null, { status: 413 });
		const id = crypto.randomUUID();
		const headers = {};
		for (const key of ["content-type", "origin", "user-agent"])
			if (request.headers.has(key)) headers[key] = request.headers.get(key);
		return new Promise((resolve) => {
			const timer = setTimeout(() => {
				this.pending.delete(id);
				resolve(new Response("School preview timeout", { status: 504 }));
			}, 18000);
			this.pending.set(id, { resolve, timer });
			socket.send(
				JSON.stringify({
					id,
					path: new URL(request.url).pathname + new URL(request.url).search,
					method: request.method,
					headers,
					body: btoa(String.fromCharCode(...new Uint8Array(body))),
				}),
			);
		});
	}
	webSocketMessage(socket, message) {
		try {
			if (typeof message !== "string" || message.length > 16 * 1024 * 1024)
				return;
			const result = JSON.parse(message),
				pending = this.pending.get(result.id);
			if (!pending) return;
			this.pending.delete(result.id);
			clearTimeout(pending.timer);
			const bytes = Uint8Array.from(atob(result.body || ""), (c) =>
				c.charCodeAt(0),
			);
			pending.resolve(
				new Response(bytes, { status: result.status, headers: result.headers }),
			);
		} catch {}
	}
	webSocketClose(socket) {
		socket.close();
		for (const entry of this.pending.values()) {
			clearTimeout(entry.timer);
			entry.resolve(
				new Response("School preview disconnected", { status: 503 }),
			);
		}
		this.pending.clear();
	}
	webSocketError(socket) {
		this.webSocketClose(socket);
	}
}
