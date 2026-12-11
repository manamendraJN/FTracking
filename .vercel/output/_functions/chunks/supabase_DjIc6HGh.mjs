import { createServerClient } from "@supabase/ssr";
// src/lib/supabase.ts
function createSupabaseServerClient(cookies, request) {
	return createServerClient("https://vrfltspyqimamxhttsxv.supabase.co", "sb_publishable_Quk76n6CZvgoFEXzPPCCbA_-GD3rbwV", {
		auth: { flowType: "pkce" },
		cookieOptions: {
			path: "/",
			sameSite: "lax",
			httpOnly: true,
			secure: new URL(request.url).protocol === "https:"
		},
		cookies: {
			getAll: () => (request.headers.get("cookie") ?? "").split(";").flatMap((part) => {
				const separator = part.indexOf("=");
				if (separator < 0) return [];
				const name = part.slice(0, separator).trim();
				const raw = part.slice(separator + 1).trim();
				try {
					return [{
						name,
						value: decodeURIComponent(raw)
					}];
				} catch {
					return [{
						name,
						value: raw
					}];
				}
			}),
			setAll: (values) => values.forEach(({ name, value, options }) => cookies.set(name, value, options))
		}
	});
}
export { createSupabaseServerClient as t };
