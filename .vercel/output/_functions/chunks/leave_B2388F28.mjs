import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as calculateLeaveDays } from "./leave_B1rdfABo.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/pages/api/leave.ts
var leave_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var defaults = [
	"Annual Leave",
	"Casual Leave",
	"Medical Leave",
	"No-Pay Leave",
	"Half-Day Leave",
	"Other Custom Leave"
];
var dateOnly = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to manage leave." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	if (body.action === "seed-defaults") {
		const { data: existing, error: readError } = await supabase.from("leave_types").select("name").eq("user_id", user.id);
		if (readError) return Response.json({ error: databaseError(readError, "Unable to read your leave types.") }, { status: 400 });
		const names = new Set((existing ?? []).map((x) => x.name));
		const rows = defaults.filter((name) => !names.has(name)).map((name) => ({
			user_id: user.id,
			name,
			is_paid: name === "No-Pay Leave" ? false : null,
			annual_entitlement: null,
			accrual_method: "none",
			settings: {
				count_weekends: null,
				count_public_holidays: null,
				public_holidays: [],
				half_day_allowed: name === "Half-Day Leave"
			}
		}));
		if (rows.length) {
			const { error } = await supabase.from("leave_types").insert(rows);
			if (error) {
				const message = error.code === "23502" && error.message.includes("is_paid") ? "Your database still requires a paid/unpaid choice. Run supabase/migrations/202612100005_leave_type_paid_status_nullable.sql in Supabase SQL Editor, then try again." : databaseError(error, "Unable to create default leave types.");
				return Response.json({ error: message }, { status: 400 });
			}
		}
		const { data, error } = await supabase.from("leave_types").select("id,name,description,is_paid,annual_entitlement,accrual_method,settings,is_active").eq("user_id", user.id).order("name");
		if (error) return Response.json({ error: databaseError(error, "Unable to load your leave types.") }, { status: 400 });
		return Response.json({ leaveTypes: data ?? [] });
	}
	if (body.action === "status" && typeof body.id === "string" && [
		"pending",
		"approved",
		"rejected",
		"cancelled",
		"draft"
	].includes(body.status)) {
		const decidedAt = ["approved", "rejected"].includes(body.status) ? (/* @__PURE__ */ new Date()).toISOString() : null;
		const { data, error } = await supabase.from("leave_applications").update({
			status: body.status,
			decided_at: decidedAt
		}).eq("id", body.id).eq("user_id", user.id).select("id,status,decided_at").maybeSingle();
		if (error) return Response.json({ error: databaseError(error, "Unable to update the leave application.") }, { status: 400 });
		if (!data) return Response.json({ error: "Leave application was not found." }, { status: 404 });
		const { data: settings } = await supabase.from("user_settings").select("preferences").eq("user_id", user.id).maybeSingle();
		if (settings?.preferences?.notifications?.leave_updates !== false) await supabase.from("notifications").insert({
			user_id: user.id,
			kind: "leave_update",
			title: "Leave application updated",
			body: `Leave application status changed to ${body.status}.`
		});
		return Response.json({ application: data });
	}
	if (body.action === "create-type") {
		const name = typeof body.name === "string" ? body.name.trim() : "";
		if (!name || name.length > 100) return Response.json({ error: "Enter a leave type name up to 100 characters." }, { status: 400 });
		const paid = body.is_paid === true ? true : body.is_paid === false ? false : null;
		const entitlement = body.annual_entitlement === "" || body.annual_entitlement == null ? null : Number(body.annual_entitlement);
		if (entitlement !== null && (!Number.isFinite(entitlement) || entitlement < 0 || entitlement > 366)) return Response.json({ error: "Entitlement must be between 0 and 366 days." }, { status: 400 });
		const holidays = Array.isArray(body.public_holidays) ? body.public_holidays : [];
		if (holidays.length > 100 || holidays.some((date) => !dateOnly(date))) return Response.json({ error: "Public holiday dates must use YYYY-MM-DD (up to 100 dates)." }, { status: 400 });
		const settings = {
			count_weekends: body.count_weekends === true ? true : body.count_weekends === false ? false : null,
			count_public_holidays: body.count_public_holidays === true ? true : body.count_public_holidays === false ? false : null,
			public_holidays: holidays,
			half_day_allowed: body.half_day_allowed === true
		};
		const { data, error } = await supabase.from("leave_types").insert({
			user_id: user.id,
			name,
			description: typeof body.description === "string" ? body.description.trim() || null : null,
			is_paid: paid,
			annual_entitlement: entitlement,
			accrual_method: [
				"annual",
				"monthly",
				"none"
			].includes(body.accrual_method) ? body.accrual_method : "none",
			settings
		}).select("id,name,description,is_paid,annual_entitlement,accrual_method,settings,is_active").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to save leave type. Ensure its name is unique.") }, { status: 400 });
		return Response.json({ leaveType: data }, { status: 201 });
	}
	if (body.action === "update-type" && typeof body.id === "string") {
		const name = typeof body.name === "string" ? body.name.trim() : "";
		if (!name || name.length > 100) return Response.json({ error: "Enter a leave type name up to 100 characters." }, { status: 400 });
		const paid = body.is_paid === true ? true : body.is_paid === false ? false : null;
		const entitlement = body.annual_entitlement === "" || body.annual_entitlement == null ? null : Number(body.annual_entitlement);
		if (entitlement !== null && (!Number.isFinite(entitlement) || entitlement < 0 || entitlement > 366)) return Response.json({ error: "Entitlement must be between 0 and 366 days." }, { status: 400 });
		const holidays = Array.isArray(body.public_holidays) ? body.public_holidays : [];
		if (holidays.length > 100 || holidays.some((date) => !dateOnly(date))) return Response.json({ error: "Public holiday dates must use YYYY-MM-DD (up to 100 dates)." }, { status: 400 });
		const settings = {
			count_weekends: body.count_weekends === true,
			count_public_holidays: body.count_public_holidays === true,
			public_holidays: holidays,
			half_day_allowed: body.half_day_allowed === true
		};
		const { data, error } = await supabase.from("leave_types").update({
			name,
			description: typeof body.description === "string" ? body.description.trim() || null : null,
			is_paid: paid,
			annual_entitlement: entitlement,
			accrual_method: [
				"annual",
				"monthly",
				"none"
			].includes(body.accrual_method) ? body.accrual_method : "none",
			settings
		}).eq("id", body.id).eq("user_id", user.id).select("id,name,description,is_paid,annual_entitlement,accrual_method,settings,is_active").maybeSingle();
		if (error) return Response.json({ error: databaseError(error, "Unable to update leave type. Names must be unique.") }, { status: 400 });
		if (!data) return Response.json({ error: "Leave type was not found." }, { status: 404 });
		return Response.json({ leaveType: data });
	}
	if (body.action === "apply") {
		const { data: type } = await supabase.from("leave_types").select("id,name,is_paid,annual_entitlement,settings").eq("id", body.leave_type_id).eq("user_id", user.id).eq("is_active", true).maybeSingle();
		if (!type) return Response.json({ error: "Choose an active leave type." }, { status: 400 });
		if (!dateOnly(body.start_date) || !dateOnly(body.end_date)) return Response.json({ error: "Enter valid start and end dates." }, { status: 400 });
		const fraction = body.day_fraction === .5 ? .5 : 1;
		let days;
		try {
			days = calculateLeaveDays(body.start_date, body.end_date, fraction, type.settings ?? {});
		} catch (e) {
			return Response.json({ error: e instanceof Error ? e.message : "Invalid leave rules." }, { status: 400 });
		}
		if (days <= 0) return Response.json({ error: "The selected dates contain no leave days under this leave type’s rules." }, { status: 400 });
		const now = (/* @__PURE__ */ new Date()).toISOString();
		const { data, error } = await supabase.from("leave_applications").insert({
			user_id: user.id,
			leave_type_id: type.id,
			start_date: body.start_date,
			end_date: body.end_date,
			day_fraction: fraction,
			requested_days: days,
			reason: typeof body.reason === "string" ? body.reason.trim().slice(0, 2e3) || null : null,
			status: "approved",
			applied_at: now,
			decided_at: now,
			policy_snapshot: {
				name: type.name,
				is_paid: type.is_paid,
				annual_entitlement: type.annual_entitlement,
				settings: type.settings
			}
		}).select("id,leave_type_id,start_date,end_date,day_fraction,requested_days,reason,status,applied_at,decided_at").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to save your leave record.") }, { status: 400 });
		return Response.json({
			application: {
				...data,
				leave_type: type
			},
			message: "Time away recorded in your personal calendar."
		}, { status: 201 });
	}
	return Response.json({ error: "Unsupported leave action." }, { status: 400 });
};
// \0virtual:astro:page:src/pages/api/leave@_@ts
var page = () => leave_exports;
export { page };
