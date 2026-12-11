import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/pages/api/projects.ts
var projects_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var statuses = [
	"active",
	"on_hold",
	"completed",
	"cancelled"
];
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to manage projects." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	if (body.action === "status" && typeof body.id === "string" && statuses.includes(body.status)) {
		const { data, error } = await supabase.from("projects").update({ status: body.status }).eq("id", body.id).eq("user_id", user.id).select("id,status").maybeSingle();
		if (error) return Response.json({ error: databaseError(error, "Unable to update project.") }, { status: 400 });
		if (!data) return Response.json({ error: "Project was not found." }, { status: 404 });
		return Response.json({ project: data });
	}
	const name = typeof body.name === "string" ? body.name.trim() : "";
	if (!name || name.length > 120) return Response.json({ error: "Enter a project name up to 120 characters." }, { status: 400 });
	const categoryId = typeof body.category_id === "string" && body.category_id ? body.category_id : null;
	if (categoryId) {
		const { data } = await supabase.from("work_categories").select("id").eq("id", categoryId).eq("user_id", user.id).eq("is_active", true).maybeSingle();
		if (!data) return Response.json({ error: "Choose an active work category." }, { status: 400 });
	}
	const isoDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
	const startDate = isoDate(body.start_date);
	const targetDate = isoDate(body.target_date);
	if (startDate && targetDate && targetDate < startDate) return Response.json({ error: "Target date must be on or after the project start date." }, { status: 400 });
	const { data, error } = await supabase.from("projects").insert({
		user_id: user.id,
		name,
		description: typeof body.description === "string" ? body.description.trim() || null : null,
		category_id: categoryId,
		start_date: startDate,
		target_date: targetDate
	}).select("id,name,description,status,start_date,target_date,category_id").single();
	if (error) return Response.json({ error: databaseError(error, "Unable to save project.") }, { status: 400 });
	return Response.json({ project: data }, { status: 201 });
};
// \0virtual:astro:page:src/pages/api/projects@_@ts
var page = () => projects_exports;
export { page };
