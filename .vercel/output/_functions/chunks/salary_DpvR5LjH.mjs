import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/services/payroll.ts
var cents = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;
var sum = (values = []) => values.reduce((total, value) => total + value, 0);
function calculateSalary(input) {
	const hourlyRate = input.method === "hourly" ? input.baseAmount : input.standardMonthlyMinutes && input.standardMonthlyMinutes > 0 ? input.baseAmount / (input.standardMonthlyMinutes / 60) : 0;
	const basic = input.method === "monthly" ? input.baseAmount : hourlyRate * ((input.workedMinutes ?? 0) / 60);
	const overtime = hourlyRate * ((input.overtimeMinutes ?? 0) / 60) * (input.overtimeMultiplier ?? 1);
	const unpaidLeaveDeduction = input.method === "monthly" && input.workingDaysPerMonth && input.workingDaysPerMonth > 0 ? input.baseAmount / input.workingDaysPerMonth * (input.unpaidLeaveDays ?? 0) : 0;
	const allowances = sum(input.allowanceAmounts);
	const deductions = sum(input.fixedDeductions) + unpaidLeaveDeduction;
	const gross = basic + allowances + overtime;
	return {
		basic: cents(basic),
		allowances: cents(allowances),
		overtime: cents(overtime),
		gross: cents(gross),
		deductions: cents(deductions),
		unpaidLeaveDeduction: cents(unpaidLeaveDeduction),
		net: cents(Math.max(0, gross - deductions))
	};
}
// src/pages/api/salary.ts
var salary_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var dateOnly = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to manage salary." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	if (body.action === "create-profile") {
		const name = typeof body.name === "string" ? body.name.trim() : "", method = body.method;
		const amount = Number(body.base_amount);
		const start = body.effective_from;
		if (!name || name.length > 100 || !["monthly", "hourly"].includes(method) || !Number.isFinite(amount) || amount < 0 || !dateOnly(start)) return Response.json({ error: "Enter a name, salary method, non-negative amount, and effective date." }, { status: 400 });
		const days = body.working_days_per_month === "" || body.working_days_per_month == null ? null : Number(body.working_days_per_month);
		const hours = body.standard_hours === "" || body.standard_hours == null ? null : Number(body.standard_hours);
		if (days !== null && (!Number.isFinite(days) || days < 1 || days > 31) || hours !== null && (!Number.isFinite(hours) || hours < 1 || hours > 24)) return Response.json({ error: "Working days must be 1–31 and standard hours 1–24." }, { status: 400 });
		const currency = typeof body.currency === "string" && /^[A-Z]{3}$/.test(body.currency) ? body.currency : "LKR";
		const { data, error } = await supabase.from("salary_profiles").insert({
			user_id: user.id,
			name,
			method,
			base_amount: amount,
			effective_from: start,
			currency,
			payment_frequency: body.payment_frequency ?? "monthly",
			working_days_per_month: days,
			standard_hours: hours
		}).select("id,name,method,payment_frequency,currency,base_amount,working_days_per_month,standard_hours,effective_from,effective_to,settings").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to save salary profile.") }, { status: 400 });
		return Response.json({ profile: data }, { status: 201 });
	}
	if (body.action === "compensation") {
		const kind = body.kind === "allowance" ? "allowance" : body.kind === "deduction" ? "deduction" : null;
		const profileId = typeof body.salary_profile_id === "string" ? body.salary_profile_id : "";
		const name = typeof body.name === "string" ? body.name.trim() : "";
		const amount = Number(body.amount);
		if (!kind || !profileId || !name || !Number.isFinite(amount) || amount < 0 || amount > 1e9 || !dateOnly(body.effective_from)) return Response.json({ error: "Enter a valid type, profile, name, amount, and effective date." }, { status: 400 });
		const { data: profile } = await supabase.from("salary_profiles").select("id").eq("id", profileId).eq("user_id", user.id).maybeSingle();
		if (!profile) return Response.json({ error: "Salary profile was not found." }, { status: 404 });
		const table = kind === "allowance" ? "salary_allowances" : "salary_deductions";
		const { data: duplicate, error: duplicateError } = await supabase.from(table).select("id").eq("user_id", user.id).eq("salary_profile_id", profileId).ilike("name", name).eq("effective_from", body.effective_from).limit(1).maybeSingle();
		if (duplicateError) return Response.json({ error: databaseError(duplicateError, `Unable to check for duplicate ${kind}s.`) }, { status: 400 });
		if (duplicate) return Response.json({ error: `This ${kind} already exists for that salary profile and effective date. Remove or update the existing item instead.` }, { status: 409 });
		const result = kind === "allowance" ? await supabase.from("salary_allowances").insert({
			user_id: user.id,
			salary_profile_id: profileId,
			name,
			amount,
			frequency: "monthly",
			is_taxable: body.is_taxable === true,
			effective_from: body.effective_from
		}).select("*").single() : await supabase.from("salary_deductions").insert({
			user_id: user.id,
			salary_profile_id: profileId,
			name,
			amount,
			method: "fixed",
			effective_from: body.effective_from
		}).select("*").single();
		if (result.error) return Response.json({ error: databaseError(result.error, `Unable to save ${kind}.`) }, { status: 400 });
		return Response.json({ compensation: result.data }, { status: 201 });
	}
	if (body.action === "delete-compensation") {
		const kind = body.kind === "allowance" ? "allowance" : body.kind === "deduction" ? "deduction" : null;
		const id = typeof body.id === "string" ? body.id : "";
		if (!kind || !id) return Response.json({ error: "Choose the allowance or deduction to remove." }, { status: 400 });
		const table = kind === "allowance" ? "salary_allowances" : "salary_deductions";
		const { data, error } = await supabase.from(table).delete().eq("id", id).eq("user_id", user.id).select("id").maybeSingle();
		if (error) return Response.json({ error: databaseError(error, `Unable to remove ${kind}.`) }, { status: 400 });
		if (!data) return Response.json({ error: `${kind === "allowance" ? "Allowance" : "Deduction"} was not found.` }, { status: 404 });
		return Response.json({
			deleted_id: data.id,
			kind
		});
	}
	if (body.action === "generate") {
		const profileId = typeof body.salary_profile_id === "string" ? body.salary_profile_id : "";
		if (!profileId || !dateOnly(body.period_start) || !dateOnly(body.period_end) || body.period_end < body.period_start) return Response.json({ error: "Choose a salary profile and a valid pay period." }, { status: 400 });
		const { data: profile } = await supabase.from("salary_profiles").select("*").eq("id", profileId).eq("user_id", user.id).lte("effective_from", body.period_end).or(`effective_to.is.null,effective_to.gte.${body.period_start}`).maybeSingle();
		if (!profile) return Response.json({ error: "No salary profile is effective for this pay period." }, { status: 400 });
		const { data: existing } = await supabase.from("salary_records").select("id,status").eq("user_id", user.id).eq("period_start", body.period_start).eq("period_end", body.period_end).maybeSingle();
		if (existing?.status === "finalized") return Response.json({ error: "This period is finalized. Historical salary snapshots are preserved." }, { status: 409 });
		const [allowances, deductions] = await Promise.all([supabase.from("salary_allowances").select("id,name,amount,frequency,is_taxable").eq("user_id", user.id).eq("salary_profile_id", profile.id).lte("effective_from", body.period_end).or(`effective_to.is.null,effective_to.gte.${body.period_start}`), supabase.from("salary_deductions").select("id,name,amount,method").eq("user_id", user.id).eq("salary_profile_id", profile.id).lte("effective_from", body.period_end).or(`effective_to.is.null,effective_to.gte.${body.period_start}`)]);
		if (allowances.error || deductions.error) return Response.json({ error: databaseError(allowances.error ?? deductions.error, "Unable to load effective salary rules.") }, { status: 400 });
		const salaryHours = profile.method === "hourly" ? Number(body.salary_hours) : void 0;
		if (profile.method === "hourly" && (!Number.isFinite(salaryHours) || salaryHours < 0 || salaryHours > 744)) return Response.json({ error: "Enter salary hours from 0 to 744. These are separate from attendance and task time." }, { status: 400 });
		const allowedAllowances = (allowances.data ?? []).filter((x) => ["monthly", "per_pay_period"].includes(x.frequency));
		const calc = calculateSalary({
			method: profile.method,
			baseAmount: Number(profile.base_amount),
			workedMinutes: salaryHours === void 0 ? void 0 : salaryHours * 60,
			standardMonthlyMinutes: profile.working_days_per_month && profile.standard_hours ? Number(profile.working_days_per_month) * Number(profile.standard_hours) * 60 : void 0,
			allowanceAmounts: allowedAllowances.map((x) => Number(x.amount)),
			fixedDeductions: (deductions.data ?? []).filter((x) => x.method === "fixed").map((x) => Number(x.amount))
		});
		const snapshot = {
			profile: {
				id: profile.id,
				name: profile.name,
				method: profile.method,
				base_amount: profile.base_amount,
				currency: profile.currency
			},
			salary_hours: salaryHours ?? null,
			allowances: allowedAllowances,
			deductions: deductions.data ?? [],
			calculation: calc
		};
		const record = {
			user_id: user.id,
			salary_profile_id: profile.id,
			period_start: body.period_start,
			period_end: body.period_end,
			currency: profile.currency,
			basic_amount: calc.basic,
			allowances_amount: calc.allowances,
			overtime_amount: calc.overtime,
			deductions_amount: calc.deductions,
			gross_amount: calc.gross,
			net_amount: calc.net,
			calculation_snapshot: snapshot,
			status: "estimated"
		};
		const { data, error } = await supabase.from("salary_records").upsert(record, { onConflict: "user_id,period_start,period_end" }).select("id,user_id,salary_profile_id,period_start,period_end,currency,basic_amount,allowances_amount,overtime_amount,deductions_amount,gross_amount,net_amount,calculation_snapshot,status,finalized_at").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to create the salary calculation.") }, { status: 400 });
		return Response.json({ record }, { status: 201 });
	}
	if (body.action === "finalize" && typeof body.id === "string") {
		const { data, error } = await supabase.from("salary_records").update({
			status: "finalized",
			finalized_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", body.id).eq("user_id", user.id).select("id,status,finalized_at").maybeSingle();
		if (error) return Response.json({ error: databaseError(error, "Unable to finalize salary record.") }, { status: 400 });
		if (!data) return Response.json({ error: "Salary record was not found." }, { status: 404 });
		return Response.json({ record: data });
	}
	if (body.action === "payment") {
		const recordId = typeof body.salary_record_id === "string" ? body.salary_record_id : "";
		const amount = Number(body.amount);
		if (!recordId || !Number.isFinite(amount) || amount <= 0 || amount > 1e9) return Response.json({ error: "Choose a salary record and enter a positive payment amount." }, { status: 400 });
		const { data: record } = await supabase.from("salary_records").select("id").eq("id", recordId).eq("user_id", user.id).maybeSingle();
		if (!record) return Response.json({ error: "Salary record was not found." }, { status: 404 });
		const { data, error } = await supabase.from("salary_payments").insert({
			user_id: user.id,
			salary_record_id: recordId,
			amount,
			paid_at: dateOnly(body.paid_at) ? (/* @__PURE__ */ new Date(`${body.paid_at}T12:00:00+05:30`)).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
			status: "pending_verification",
			reference: typeof body.reference === "string" ? body.reference.slice(0, 120) : null,
			notes: typeof body.notes === "string" ? body.notes.slice(0, 500) : null
		}).select("id,salary_record_id,amount,paid_at,status,reference,notes").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to record salary payment.") }, { status: 400 });
		return Response.json({ payment: data }, { status: 201 });
	}
	if (body.action === "payment-status" && typeof body.id === "string" && [
		"confirmed",
		"rejected",
		"pending_verification"
	].includes(body.status)) {
		const { data, error } = await supabase.from("salary_payments").update({ status: body.status }).eq("id", body.id).eq("user_id", user.id).select("id,salary_record_id,amount,paid_at,status,reference,notes").maybeSingle();
		if (error) return Response.json({ error: databaseError(error, "Unable to update payment status.") }, { status: 400 });
		if (!data) return Response.json({ error: "Payment was not found." }, { status: 404 });
		const { data: settings } = await supabase.from("user_settings").select("preferences").eq("user_id", user.id).maybeSingle();
		if (settings?.preferences?.notifications?.salary_reminders !== false) await supabase.from("notifications").insert({
			user_id: user.id,
			kind: "salary_payment",
			title: "Salary payment verified",
			body: `A payment was marked ${body.status}.`
		});
		return Response.json({ payment: data });
	}
	return Response.json({ error: "Unsupported salary action." }, { status: 400 });
};
// \0virtual:astro:page:src/pages/api/salary@_@ts
var page = () => salary_exports;
export { page };
