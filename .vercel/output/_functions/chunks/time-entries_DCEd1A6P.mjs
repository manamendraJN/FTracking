import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/pages/api/time-entries.ts
var time_entries_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var localDate = (date) => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Colombo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(date);
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to track task time." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	if (body.action === "manual") {
		const taskId = typeof body.task_id === "string" ? body.task_id : "";
		const minutes = Number(body.duration_minutes);
		const date = typeof body.entry_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.entry_date) ? body.entry_date : null;
		if (!taskId || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440 || !date) return Response.json({ error: "Choose a task, date, and duration from 1 to 1,440 minutes." }, { status: 400 });
		const { data: task } = await supabase.from("tasks").select("id,project_id,status").eq("id", taskId).eq("user_id", user.id).maybeSingle();
		if (!task) return Response.json({ error: "Task was not found." }, { status: 404 });
		if (["completed", "cancelled"].includes(task.status)) return Response.json({ error: "Time cannot be added to a completed or cancelled task." }, { status: 409 });
		const description = typeof body.description === "string" ? body.description.trim().slice(0, 500) || null : null;
		const { data, error } = await supabase.from("task_time_entries").insert({
			user_id: user.id,
			task_id: task.id,
			project_id: task.project_id,
			entry_date: date,
			duration_minutes: minutes,
			description
		}).select("id,task_id,project_id,duration_minutes,started_at,ended_at,entry_date,description").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to save tracked time.") }, { status: 400 });
		return Response.json({ entry: data }, { status: 201 });
	}
	if (body.action === "stop" && typeof body.id === "string") {
		const { data: active, error: readError } = await supabase.from("task_time_entries").select("id,started_at").eq("id", body.id).eq("user_id", user.id).not("started_at", "is", null).is("ended_at", null).maybeSingle();
		if (readError) return Response.json({ error: "Unable to read the active timer." }, { status: 400 });
		if (!active) return Response.json({ error: "The active timer was not found." }, { status: 404 });
		const now = /* @__PURE__ */ new Date();
		const minutes = Math.max(0, Math.floor((now.getTime() - new Date(active.started_at).getTime()) / 6e4));
		const { data, error } = await supabase.from("task_time_entries").update({
			ended_at: now.toISOString(),
			duration_minutes: minutes
		}).eq("id", active.id).eq("user_id", user.id).select("id,task_id,project_id,duration_minutes,started_at,ended_at").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to stop the timer.") }, { status: 400 });
		return Response.json({ entry: data });
	}
	const taskId = typeof body.task_id === "string" ? body.task_id : "";
	if (!taskId) return Response.json({ error: "Choose a task before starting its timer." }, { status: 400 });
	const { data: task } = await supabase.from("tasks").select("id,project_id,status").eq("id", taskId).eq("user_id", user.id).maybeSingle();
	if (!task) return Response.json({ error: "Task was not found." }, { status: 404 });
	if (["completed", "cancelled"].includes(task.status)) return Response.json({ error: "A completed or cancelled task cannot be timed." }, { status: 409 });
	const { data: active } = await supabase.from("task_time_entries").select("id").eq("user_id", user.id).not("started_at", "is", null).is("ended_at", null).maybeSingle();
	if (active) return Response.json({ error: "Stop your current task timer before starting another." }, { status: 409 });
	const now = /* @__PURE__ */ new Date();
	const { data, error } = await supabase.from("task_time_entries").insert({
		user_id: user.id,
		task_id: task.id,
		project_id: task.project_id,
		started_at: now.toISOString(),
		entry_date: localDate(now),
		duration_minutes: 0
	}).select("id,task_id,project_id,duration_minutes,started_at,ended_at").single();
	if (error) return Response.json({ error: "Could not start timer. Check that no other timer is running." }, { status: 409 });
	return Response.json({ entry: data }, { status: 201 });
};
// \0virtual:astro:page:src/pages/api/time-entries@_@ts
var page = () => time_entries_exports;
export { page };
