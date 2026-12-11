import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/pages/api/export.ts
var export_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
var quote = (value) => {
	let text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
	if (/^[\s]*[=+@\-]/.test(text)) text = `'${text}`;
	return `"${text.replaceAll("\"", "\"\"")}"`;
};
var csv = (rows) => {
	if (!rows.length) return "";
	const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
	return [keys.map(quote).join(","), ...rows.map((row) => keys.map((key) => quote(row[key])).join(","))].join("\r\n");
};
var backupSpecs = [
	[
		"profile",
		"profiles",
		"id,display_name,timezone,currency,created_at,updated_at"
	],
	[
		"settings",
		"user_settings",
		"user_id,preferences,created_at,updated_at"
	],
	[
		"categories",
		"work_categories",
		"*"
	],
	[
		"projects",
		"projects",
		"*"
	],
	[
		"tasks",
		"tasks",
		"*"
	],
	[
		"schedules",
		"work_schedules",
		"*"
	],
	[
		"attendance",
		"attendance_records",
		"*"
	],
	[
		"breaks",
		"attendance_breaks",
		"*"
	],
	[
		"task_time",
		"task_time_entries",
		"*"
	],
	[
		"leave_policies",
		"leave_policies",
		"*"
	],
	[
		"leave_types",
		"leave_types",
		"*"
	],
	[
		"leave_applications",
		"leave_applications",
		"*"
	],
	[
		"leave_balances",
		"leave_balances",
		"*"
	],
	[
		"salary_profiles",
		"salary_profiles",
		"*"
	],
	[
		"salary_allowances",
		"salary_allowances",
		"*"
	],
	[
		"salary_deductions",
		"salary_deductions",
		"*"
	],
	[
		"overtime_rules",
		"overtime_rules",
		"*"
	],
	[
		"salary_records",
		"salary_records",
		"*"
	],
	[
		"salary_payments",
		"salary_payments",
		"*"
	],
	[
		"financial_categories",
		"financial_categories",
		"*"
	],
	[
		"allocation_rules",
		"allocation_rules",
		"*"
	],
	[
		"monthly_allocations",
		"monthly_allocations",
		"*"
	],
	[
		"transactions",
		"financial_transactions",
		"*"
	],
	[
		"calendar_integrations",
		"calendar_integrations",
		"id,provider,calendar_id,status,last_synced_at,created_at"
	],
	[
		"calendar_events",
		"calendar_events",
		"*"
	],
	[
		"notifications",
		"notifications",
		"*"
	],
	[
		"audit_logs",
		"audit_logs",
		"*"
	]
];
var GET = async ({ url, cookies, request }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to export personal data." }, { status: 401 });
	const type = url.searchParams.get("type") ?? "";
	if (type === "all") {
		let results;
		try {
			results = await Promise.all(backupSpecs.map(async ([key, table, select]) => {
				const ownerColumn = key === "profile" ? "id" : "user_id";
				const { data, error } = await supabase.from(table).select(select).eq(ownerColumn, user.id).limit(10001);
				if (error) throw new Error(`Could not export ${key}: ${error.message}`);
				if ((data ?? []).length > 1e4) throw new Error(`Backup limit exceeded for ${key}; export fewer records or contact support.`);
				return [key, data ?? []];
			}));
		} catch (error) {
			return Response.json({ error: error instanceof Error ? error.message : "Could not create backup." }, { status: 400 });
		}
		const records = Object.fromEntries(results);
		const profileRows = records.profile;
		const profile = profileRows[0] ? {
			...profileRows[0],
			id: user.id
		} : null;
		return new Response(JSON.stringify({
			format: "ftracking-personal-backup-v1",
			exported_at: (/* @__PURE__ */ new Date()).toISOString(),
			profile,
			records
		}, null, 2), { headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Content-Disposition": "attachment; filename=\"ftracking-backup.json\"",
			"Cache-Control": "private, no-store"
		} });
	}
	const spec = {
		attendance: {
			table: "attendance_records",
			select: "*"
		},
		tasks: {
			table: "tasks",
			select: "*"
		},
		schedules: {
			table: "work_schedules",
			select: "*"
		},
		projects: {
			table: "projects",
			select: "*"
		},
		leave: {
			table: "leave_applications",
			select: "*"
		},
		salary: {
			table: "salary_records",
			select: "*"
		},
		payments: {
			table: "salary_payments",
			select: "*"
		},
		transactions: {
			table: "financial_transactions",
			select: "*"
		},
		time: {
			table: "task_time_entries",
			select: "*"
		}
	}[type];
	if (!spec) return Response.json({ error: "Choose a supported export type." }, { status: 400 });
	const { data, error } = await supabase.from(spec.table).select(spec.select).eq("user_id", user.id).limit(1e4);
	if (error) return Response.json({ error: "Unable to export these records." }, { status: 400 });
	return new Response(csv(data ?? []), { headers: {
		"Content-Type": "text/csv; charset=utf-8",
		"Content-Disposition": `attachment; filename="ftracking-${type}.csv"`,
		"Cache-Control": "private, no-store"
	} });
};
// \0virtual:astro:page:src/pages/api/export@_@ts
var page = () => export_exports;
export { page };
