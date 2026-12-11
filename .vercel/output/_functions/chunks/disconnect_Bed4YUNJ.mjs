import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { r as googleConfig, t as decryptGoogleTokens } from "./google-calendar_CZ0BZTut.mjs";
// src/pages/api/google/disconnect.ts
var disconnect_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var POST = async ({ cookies, request }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to disconnect Calendar." }, { status: 401 });
	const { data: integration } = await supabase.from("calendar_integrations").select("id,settings").eq("user_id", user.id).eq("provider", "google").maybeSingle();
	if (!integration) return Response.json({ error: "No connected Calendar account was found." }, { status: 404 });
	try {
		if (typeof integration.settings?.credentials === "string") {
			const tokens = decryptGoogleTokens(integration.settings.credentials, googleConfig().key);
			if (tokens.refresh_token) await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(tokens.refresh_token)}`, {
				method: "POST",
				headers: { "Content-Type": "application/x-www-form-urlencoded" }
			});
		}
	} catch {}
	const { data, error } = await supabase.from("calendar_integrations").update({
		status: "disconnected",
		settings: { credentials: null }
	}).eq("id", integration.id).eq("user_id", user.id).select("id").maybeSingle();
	if (error) return Response.json({ error: "Unable to disconnect Calendar." }, { status: 400 });
	if (!data) return Response.json({ error: "Calendar connection was not found." }, { status: 404 });
	return Response.json({ ok: true });
};
// \0virtual:astro:page:src/pages/api/google/disconnect@_@ts
var page = () => disconnect_exports;
export { page };
