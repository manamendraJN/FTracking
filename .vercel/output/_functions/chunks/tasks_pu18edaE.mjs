import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/pages/api/tasks.ts
var tasks_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return new Response(JSON.stringify({ error: "Supabase is not configured." }), { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return new Response(JSON.stringify({ error: "Sign in to manage tasks." }), { status: 401 });
	const body = await request.json().catch(() => ({}));
	if (body.action === "complete" && typeof body.id === "string") {
		const { data, error } = await supabase.from("tasks").update({
			status: "completed",
			completed_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", body.id).eq("user_id", user.id).select("id,status,completed_at").maybeSingle();
		if (error) return new Response(JSON.stringify({ error: databaseError(error, "Unable to complete task.") }), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
		if (!data) return new Response(JSON.stringify({ error: "Task was not found." }), { status: 404 });
		return new Response(JSON.stringify({ task: data }), {
			status: 200,
			headers: { "Content-Type": "application/json" }
		});
	}
	const title = typeof body.title === "string" ? body.title.trim() : "";
	if (!title || title.length > 180) return new Response(JSON.stringify({ error: "Enter a task title up to 180 characters." }), {
		status: 400,
		headers: { "Content-Type": "application/json" }
	});
	const priority = [
		"low",
		"medium",
		"high",
		"urgent"
	].includes(body.priority) ? body.priority : "medium";
	const dueDate = typeof body.due_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.due_date) ? body.due_date : null;
	const estimatedMinutes = Number.isInteger(body.estimated_minutes) && body.estimated_minutes >= 0 && body.estimated_minutes <= 1e6 ? body.estimated_minutes : null;
	const projectId = typeof body.project_id === "string" && body.project_id ? body.project_id : null;
	if (projectId) {
		const { data } = await supabase.from("projects").select("id").eq("id", projectId).eq("user_id", user.id).eq("status", "active").maybeSingle();
		if (!data) return new Response(JSON.stringify({ error: "Choose an active project that belongs to your account." }), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
	}
	const { data, error } = await supabase.from("tasks").insert({
		user_id: user.id,
		title,
		description: typeof body.description === "string" ? body.description.trim() || null : null,
		priority,
		due_date: dueDate,
		project_id: projectId,
		estimated_minutes: estimatedMinutes
	}).select("id,title,description,status,priority,due_date,project_id,estimated_minutes").single();
	if (error) return new Response(JSON.stringify({ error: databaseError(error, "Unable to save task.") }), {
		status: 400,
		headers: { "Content-Type": "application/json" }
	});
	return new Response(JSON.stringify({ task: data }), {
		status: 201,
		headers: { "Content-Type": "application/json" }
	});
};
// \0virtual:astro:page:src/pages/api/tasks@_@ts
var page = () => tasks_exports;
export { page };
