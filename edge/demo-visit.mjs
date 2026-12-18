export async function simulate(request, env) {
	const send = (status, ok, message) =>
		Response.json(
			{ ok, message },
			{
				status,
				headers: {
					"Cache-Control": "no-store",
					"X-Content-Type-Options": "nosniff",
				},
			},
		);
	if (
		request.method !== "POST" ||
		request.headers.get("Origin") !== new URL(request.url).origin
	)
		return send(403, false, "Open the sample planner again.");
	if (!(Number(request.headers.get("Content-Length") || Infinity) <= 8192))
		return send(413, false, "Use the preset choices only.");
	try {
		const data = await request.formData();
		if (
			!data.get("website") &&
			JSON.parse(env.PROGRAMMES).includes(data.get("programme")) &&
			["A morning visit", "An afternoon visit"].includes(
				data.get("visit_preference"),
			)
		)
			return send(
				200,
				true,
				"Sample complete. No visit was booked, no email sent and no receipt saved.",
			);
	} catch {}
	return send(422, false, "Choose a programme and a time of day.");
}
