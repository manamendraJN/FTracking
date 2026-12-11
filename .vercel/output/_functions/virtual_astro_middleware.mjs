import { rt as defineMiddleware, t as sequence } from "./chunks/sequence_CR7qIomR.mjs";
// src/middleware.ts
var onRequest$1 = defineMiddleware(async ({ request, url }, next) => {
	if ([
		"POST",
		"PUT",
		"PATCH",
		"DELETE"
	].includes(request.method)) {
		const origin = request.headers.get("origin");
		const fetchSite = request.headers.get("sec-fetch-site");
		if (origin && origin !== url.origin || fetchSite === "cross-site") return new Response("Cross-origin request blocked.", {
			status: 403,
			headers: {
				"Cache-Control": "no-store",
				"Content-Type": "text/plain; charset=utf-8"
			}
		});
	}
	const response = await next();
	const headers = new Headers(response.headers);
	headers.set("X-Content-Type-Options", "nosniff");
	headers.set("X-Frame-Options", "DENY");
	headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
	headers.set("Cache-Control", "private, no-store");
	if (url.protocol === "https:") headers.set("Strict-Transport-Security", "max-age=31536000");
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
});
// \0virtual:astro:middleware
var onRequest = sequence(onRequest$1);
export { onRequest };
