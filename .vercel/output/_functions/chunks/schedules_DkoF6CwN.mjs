import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/pages/api/schedules.ts
var schedules_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to manage schedules." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	if (body.action === "cancel" && typeof body.id === "string") {
		const { data, error } = await supabase.from("work_schedules").update({ status: "cancelled" }).eq("id", body.id).eq("user_id", user.id).select("id,status").maybeSingle();
		if (error) return Response.json({ error: databaseError(error, "Unable to cancel schedule.") }, { status: 400 });
		if (!data) return Response.json({ error: "Schedule was not found." }, { status: 404 });
		return Response.json({ schedule: data });
	}
	const title = typeof body.title === "string" ? body.title.trim() : "";
	const start = typeof body.starts_at === "string" ? new Date(body.starts_at) : null;
	const end = typeof body.ends_at === "string" ? new Date(body.ends_at) : null;
	if (!title || title.length > 180 || !start || !end || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) return Response.json({ error: "Provide a title and a valid end time after the start time." }, { status: 400 });
	const categoryId = typeof body.category_id === "string" && body.category_id ? body.category_id : null;
	if (categoryId) {
		const { data } = await supabase.from("work_categories").select("id").eq("id", categoryId).eq("user_id", user.id).maybeSingle();
		if (!data) return Response.json({ error: "Choose one of your active work categories." }, { status: 400 });
	}
	const { data, error } = await supabase.from("work_schedules").insert({
		user_id: user.id,
		title,
		description: typeof body.description === "string" ? body.description.trim() || null : null,
		starts_at: start.toISOString(),
		ends_at: end.toISOString(),
		category_id: categoryId
	}).select("id,title,description,starts_at,ends_at,status,category_id").single();
	if (error) return Response.json({ error: databaseError(error, "Unable to save schedule.") }, { status: 400 });
	return Response.json({ schedule: data }, { status: 201 });
};
// \0virtual:astro:page:src/pages/api/schedules@_@ts
var page = () => schedules_exports;
export { page };
