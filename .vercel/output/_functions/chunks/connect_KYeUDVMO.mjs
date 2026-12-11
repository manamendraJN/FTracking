import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { randomBytes } from "node:crypto";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { i as googleRedirectUri, r as googleConfig } from "./google-calendar_CZ0BZTut.mjs";
// src/pages/api/google/connect.ts
var connect_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
var GET = async ({ cookies, request, redirect }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return redirect("/settings?calendar=not-configured");
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return redirect("/login");
	let config;
	try {
		config = googleConfig();
	} catch {
		return redirect("/settings?calendar=not-configured");
	}
	const state = randomBytes(32).toString("base64url");
	cookies.set("google_oauth_state", state, {
		httpOnly: true,
		secure: new URL(request.url).protocol === "https:",
		sameSite: "lax",
		path: "/api/google/callback",
		maxAge: 600
	});
	const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
	auth.searchParams.set("client_id", config.clientId);
	auth.searchParams.set("redirect_uri", googleRedirectUri(new URL(request.url).origin));
	auth.searchParams.set("response_type", "code");
	auth.searchParams.set("scope", "https://www.googleapis.com/auth/calendar.events");
	auth.searchParams.set("access_type", "offline");
	auth.searchParams.set("prompt", "consent");
	auth.searchParams.set("state", state);
	return redirect(auth.toString());
};
// \0virtual:astro:page:src/pages/api/google/connect@_@ts
var page = () => connect_exports;
export { page };
