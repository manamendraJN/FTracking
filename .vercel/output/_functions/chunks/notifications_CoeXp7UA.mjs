import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/pages/api/notifications.ts
var notifications_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to manage notifications." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	const now = (/* @__PURE__ */ new Date()).toISOString();
	if (body.action === "read" && typeof body.id === "string") {
		const { data, error } = await supabase.from("notifications").update({ read_at: now }).eq("id", body.id).eq("user_id", user.id).select("id,read_at").maybeSingle();
		if (error) return Response.json({ error: "Unable to mark notification read." }, { status: 400 });
		if (!data) return Response.json({ error: "Notification was not found." }, { status: 404 });
		return Response.json({ notification: data });
	}
	if (body.action === "read-all") {
		const { error } = await supabase.from("notifications").update({ read_at: now }).eq("user_id", user.id).is("read_at", null);
		if (error) return Response.json({ error: "Unable to mark notifications read." }, { status: 400 });
		return Response.json({ ok: true });
	}
	return Response.json({ error: "Unsupported notification action." }, { status: 400 });
};
// \0virtual:astro:page:src/pages/api/notifications@_@ts
var page = () => notifications_exports;
export { page };
