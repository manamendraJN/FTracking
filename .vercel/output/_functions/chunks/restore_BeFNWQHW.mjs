import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/pages/api/backup/restore.ts
var restore_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var MAX_BACKUP_BYTES = 26214400;
var tables = [
	["categories", "work_categories"],
	["projects", "projects"],
	["tasks", "tasks"],
	["schedules", "work_schedules"],
	["attendance", "attendance_records"],
	["breaks", "attendance_breaks"],
	["task_time", "task_time_entries"],
	["leave_policies", "leave_policies"],
	["leave_types", "leave_types"],
	["leave_applications", "leave_applications"],
	["leave_balances", "leave_balances"],
	["salary_profiles", "salary_profiles"],
	["salary_allowances", "salary_allowances"],
	["salary_deductions", "salary_deductions"],
	["overtime_rules", "overtime_rules"],
	["salary_records", "salary_records"],
	["salary_payments", "salary_payments"],
	["financial_categories", "financial_categories"],
	["allocation_rules", "allocation_rules"],
	["monthly_allocations", "monthly_allocations"],
	["transactions", "financial_transactions"],
	["calendar_integrations", "calendar_integrations"],
	["calendar_events", "calendar_events"],
	["notifications", "notifications"],
	["audit_logs", "audit_logs"]
];
var isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in before restoring personal data." }, { status: 401 });
	if (Number(request.headers.get("content-length") ?? 0) > MAX_BACKUP_BYTES) return Response.json({ error: "Backup file is larger than 25 MB." }, { status: 413 });
	let backup;
	try {
		backup = await request.json();
	} catch {
		return Response.json({ error: "The selected file is not valid JSON." }, { status: 400 });
	}
	if (new TextEncoder().encode(JSON.stringify(backup)).byteLength > MAX_BACKUP_BYTES) return Response.json({ error: "Backup file is larger than 25 MB." }, { status: 413 });
	if (!isObject(backup) || !["ftracking-personal-backup-v1", "ftracking-personal-export-v1"].includes(backup.format) || !isObject(backup.records)) return Response.json({ error: "This is not a supported FTracking backup file." }, { status: 400 });
	const records = backup.records;
	for (const [key] of tables) if (records[key] !== void 0 && (!Array.isArray(records[key]) || records[key].length > 1e4 || records[key].some((row) => !isObject(row)))) return Response.json({ error: `The ${key} section in this backup is invalid or exceeds 10,000 rows.` }, { status: 400 });
	const counts = {};
	const profile = isObject(backup.profile) ? backup.profile : Array.isArray(records.profile) ? records.profile[0] : null;
	if (profile) {
		const { error } = await supabase.from("profiles").upsert({
			...profile,
			id: user.id
		}, { onConflict: "id" });
		if (error) return Response.json({ error: databaseError(error, "Could not restore profile settings.") }, { status: 400 });
		counts.profile = 1;
	}
	const settingsRows = records.settings ?? [];
	if (settingsRows.length) {
		const { error } = await supabase.from("user_settings").upsert(settingsRows.map((row) => ({
			...row,
			user_id: user.id
		})), { onConflict: "user_id" });
		if (error) return Response.json({ error: databaseError(error, "Could not restore preferences.") }, { status: 400 });
		counts.settings = settingsRows.length;
	}
	for (const [key, table] of tables) {
		const rows = records[key] ?? [];
		if (!rows.length) continue;
		const sanitized = rows.map((row) => {
			if (key === "calendar_integrations") return {
				id: row.id,
				user_id: user.id,
				provider: row.provider ?? "google",
				calendar_id: row.calendar_id ?? null,
				status: "disconnected",
				last_synced_at: null,
				settings: {}
			};
			return {
				...row,
				user_id: user.id
			};
		});
		const { error } = await supabase.from(table).upsert(sanitized, { onConflict: "id" });
		if (error) return Response.json({
			error: databaseError(error, `Restore stopped at ${key}. Earlier sections may already have been restored; retrying this same backup is safe.`),
			restored: counts
		}, { status: 400 });
		counts[key] = rows.length;
	}
	return Response.json({
		ok: true,
		restored: counts,
		message: "Backup data was merged. Existing records not in the file were left untouched. Google Calendar must be connected again."
	});
};
// \0virtual:astro:page:src/pages/api/backup/restore@_@ts
var page = () => restore_exports;
export { page };
