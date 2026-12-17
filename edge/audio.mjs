// Workers Static Assets ignores Range. Only the four bounded MP3s use this handler.
export default {
	async fetch(request, env) {
		if (!["GET", "HEAD"].includes(request.method))
			return new Response(null, { status: 405 });
		const file = await env.ASSETS.fetch(new Request(request.url));
		if (!file.ok) return file;
		const headers = new Headers(file.headers);
		headers.set("Accept-Ranges", "bytes");
		const range = request.headers.get("range");
		if (!range || request.method === "HEAD")
			return new Response(request.method === "HEAD" ? null : file.body, {
				headers,
			});
		const bytes = await file.arrayBuffer(),
			size = bytes.byteLength;
		const match = /^bytes=(\d*)-(\d*)$/.exec(range);
		const start = match?.[1]
			? Number(match[1])
			: Math.max(0, size - Number(match?.[2]));
		const end =
			match?.[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
		headers.delete("Content-Length");
		if (!(start <= end)) {
			headers.set("Content-Range", "bytes */" + size);
			return new Response(null, { status: 416, headers });
		}
		headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
		return new Response(bytes.slice(start, end + 1), { status: 206, headers });
	},
};
