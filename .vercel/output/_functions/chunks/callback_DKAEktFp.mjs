import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { i as googleRedirectUri, n as encryptGoogleTokens, r as googleConfig, t as decryptGoogleTokens } from "./google-calendar_CZ0BZTut.mjs";
// src/pages/api/google/callback.ts
var callback_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
var GET = async ({ cookies, request, url, redirect }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return redirect("/settings?calendar=not-configured");
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return redirect("/login");
	const expected = cookies.get("google_oauth_state")?.value;
	cookies.delete("google_oauth_state", { path: "/api/google/callback" });
	if (!expected || expected !== url.searchParams.get("state") || url.searchParams.has("error")) return redirect("/settings?calendar=error");
	const code = url.searchParams.get("code");
	if (!code) return redirect("/settings?calendar=error");
	try {
		const config = googleConfig();
		const form = new URLSearchParams({
			code,
			client_id: config.clientId,
			client_secret: config.clientSecret,
			redirect_uri: googleRedirectUri(url.origin),
			grant_type: "authorization_code"
		});
		const response = await fetch("https://oauth2.googleapis.com/token", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: form
		});
		const result = await response.json();
		if (!response.ok || !result.access_token) throw new Error("Google OAuth token exchange failed.");
		const { data: current } = await supabase.from("calendar_integrations").select("id,settings").eq("user_id", user.id).eq("provider", "google").maybeSingle();
		const oldSettings = current?.settings ?? {};
		let oldRefresh = "";
		try {
			if (typeof oldSettings.credentials === "string") oldRefresh = decryptGoogleTokens(oldSettings.credentials, config.key).refresh_token;
		} catch {}
		const tokens = {
			access_token: result.access_token,
			refresh_token: result.refresh_token ?? oldRefresh,
			expires_at: Date.now() + Number(result.expires_in ?? 3600) * 1e3,
			token_type: result.token_type,
			scope: result.scope
		};
		if (!tokens.refresh_token) throw new Error("Google did not issue a refresh token. Reconnect and grant offline access.");
		const values = {
			user_id: user.id,
			provider: "google",
			calendar_id: "primary",
			status: "connected",
			settings: {
				credentials: encryptGoogleTokens(tokens, config.key),
				direction: "two-way",
				sync_categories: []
			}
		};
		if ((current ? await supabase.from("calendar_integrations").update(values).eq("id", current.id).eq("user_id", user.id) : await supabase.from("calendar_integrations").insert(values)).error) throw new Error("Could not save calendar connection.");
		return redirect("/settings?calendar=connected");
	} catch {
		return redirect("/settings?calendar=error");
	}
};
// \0virtual:astro:page:src/pages/api/google/callback@_@ts
var page = () => callback_exports;
export { page };
