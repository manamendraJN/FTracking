import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/pages/api/attendance.ts
var attendance_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var dateOnly = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
var timeOnly = (value) => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
var colomboDate = (date = /* @__PURE__ */ new Date()) => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Colombo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(date);
var attendanceSelect = "id,work_date,checked_in_at,checked_out_at,status,source,notes";
var dbFailure = (error, message) => Response.json({ error: databaseError(error, message) }, { status: 400 });
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to record attendance." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	const now = /* @__PURE__ */ new Date();
	const today = colomboDate(now);
	if (body.action === "check-in" || body.action === "resume") {
		const { data: active, error: activeError } = await supabase.from("attendance_records").select("id").eq("user_id", user.id).is("checked_out_at", null).order("checked_in_at", { ascending: false }).limit(1).maybeSingle();
		if (activeError) return dbFailure(activeError, "Unable to check current attendance.");
		if (active) return Response.json({ error: "You already have an open attendance session. Check out that session first." }, { status: 409 });
		const { data: lastToday, error: todayError } = await supabase.from("attendance_records").select(attendanceSelect).eq("user_id", user.id).eq("work_date", today).order("checked_in_at", { ascending: false }).limit(1).maybeSingle();
		if (todayError) return dbFailure(todayError, "Unable to check today’s attendance.");
		if (body.action === "check-in" && lastToday?.checked_out_at) return Response.json({ error: "Today is marked complete. Use Resume work if you checked out early." }, { status: 409 });
		if (body.action === "resume" && !lastToday?.checked_out_at) return Response.json({ error: "There is no completed session today to resume." }, { status: 409 });
		const { data, error } = await supabase.from("attendance_records").insert({
			user_id: user.id,
			work_date: today,
			checked_in_at: now.toISOString(),
			status: "currently_working",
			source: "clock",
			notes: body.action === "resume" ? "Continued work after an early checkout." : null
		}).select(attendanceSelect).single();
		if (error) return dbFailure(error, body.action === "resume" ? "Unable to resume work." : "Unable to check in.");
		if (body.action === "resume" && lastToday) {
			const { error: auditError } = await supabase.from("audit_logs").insert({
				user_id: user.id,
				entity_type: "attendance",
				entity_id: data.id,
				action: "resumed",
				reason: "User resumed work after checkout.",
				before_data: lastToday,
				after_data: data
			});
			if (auditError) console.error("Attendance resume audit could not be saved:", auditError.code, auditError.message);
		}
		return Response.json({
			attendance: data,
			message: body.action === "resume" ? "Work resumed. This is recorded as a separate session." : "Check-in recorded."
		}, { status: 201 });
	}
	if (body.action === "check-out") {
		const { data: active, error: activeError } = await supabase.from("attendance_records").select("id").eq("user_id", user.id).is("checked_out_at", null).order("checked_in_at", { ascending: false }).limit(1).maybeSingle();
		if (activeError) return dbFailure(activeError, "Unable to find the active attendance session.");
		if (!active) return Response.json({ error: "There is no active work session to check out." }, { status: 409 });
		const { data, error } = await supabase.from("attendance_records").update({
			checked_out_at: now.toISOString(),
			status: "completed"
		}).eq("id", active.id).eq("user_id", user.id).is("checked_out_at", null).select(attendanceSelect).single();
		if (error) return dbFailure(error, "Unable to check out.");
		return Response.json({
			attendance: data,
			message: "Checked out. Today is marked complete; use Resume work if this was early."
		});
	}
	if (body.action === "manual-entry") {
		const workDate = body.work_date;
		if (!dateOnly(workDate) || !timeOnly(body.checked_in_time) || !timeOnly(body.checked_out_time)) return Response.json({ error: "Enter a work date, check-in time, and check-out time." }, { status: 400 });
		const checkedInAt = /* @__PURE__ */ new Date(`${workDate}T${body.checked_in_time}:00+05:30`);
		const checkedOutAt = /* @__PURE__ */ new Date(`${workDate}T${body.checked_out_time}:00+05:30`);
		if (!Number.isFinite(checkedInAt.getTime()) || !Number.isFinite(checkedOutAt.getTime()) || checkedOutAt <= checkedInAt) return Response.json({ error: "Check-out time must be later than check-in time on the same date." }, { status: 400 });
		if (checkedInAt > now || checkedOutAt > now) return Response.json({ error: "Manual attendance cannot be entered in the future." }, { status: 400 });
		const { data, error } = await supabase.from("attendance_records").insert({
			user_id: user.id,
			work_date: workDate,
			checked_in_at: checkedInAt.toISOString(),
			checked_out_at: checkedOutAt.toISOString(),
			status: "completed",
			source: "manual",
			notes: typeof body.notes === "string" ? body.notes.trim().slice(0, 1e3) || null : null
		}).select(attendanceSelect).single();
		if (error) return dbFailure(error, "Unable to save manual attendance.");
		const { error: auditError } = await supabase.from("audit_logs").insert({
			user_id: user.id,
			entity_type: "attendance",
			entity_id: data.id,
			action: "manual_entry",
			reason: data.notes,
			after_data: data
		});
		if (auditError) console.error("Manual attendance audit could not be saved:", auditError.code, auditError.message);
		return Response.json({
			attendance: data,
			message: "Manual attendance entry saved."
		}, { status: 201 });
	}
	return Response.json({ error: "Unsupported attendance action." }, { status: 400 });
};
// \0virtual:astro:page:src/pages/api/attendance@_@ts
var page = () => attendance_exports;
export { page };
