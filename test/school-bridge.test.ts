import { test } from "node:test";
import assert from "node:assert/strict";
import { SchoolBridge } from "../edge/school-bridge.mjs";
test("school relay fails closed offline and bounds requests", async () => {
	const offline = new SchoolBridge({ getWebSockets: () => [] });
	assert.equal(
		(await offline.fetch(new Request("https://school/"))).status,
		503,
	);
	const connected = new SchoolBridge({ getWebSockets: () => [{}] });
	assert.equal(
		(
			await connected.fetch(
				new Request("https://school/sample-visit", {
					method: "POST",
					body: "x".repeat(8193),
				}),
			)
		).status,
		413,
	);
});
test("school relay returns the matching origin response and rejects an unrelated id", async () => {
	let bridge;
	const socket = {
		send: (raw) => {
			const request = JSON.parse(raw);
			queueMicrotask(() => {
				bridge.webSocketMessage(
					socket,
					JSON.stringify({ id: "unrelated", status: 200, body: btoa("wrong") }),
				);
				bridge.webSocketMessage(
					socket,
					JSON.stringify({
						id: request.id,
						status: 200,
						headers: { "content-type": "text/plain" },
						body: btoa("native school"),
					}),
				);
			});
		},
	};
	bridge = new SchoolBridge({ getWebSockets: () => [socket] });
	const response = await bridge.fetch(
		new Request("https://school/programmes/"),
	);
	assert.equal(await response.text(), "native school");
	assert.equal(bridge.pending.size, 0);
});
