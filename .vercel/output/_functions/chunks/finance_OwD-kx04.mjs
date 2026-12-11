import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { t as databaseError } from "./database-error_BC-EKDlQ.mjs";
// src/services/allocation.ts
function validateAllocationPercentages(rules, next) {
	const total = rules.filter((r) => r.category_id !== next.category_id).reduce((sum, r) => sum + Number(r.percentage), 0) + Number(next.percentage);
	if (!Number.isFinite(total) || Number(next.percentage) < 0 || Number(next.percentage) > 100) throw new Error("Allocation percentages must be between 0 and 100.");
	if (total > 100.000001) throw new Error("Active allocations cannot exceed 100% of confirmed income.");
	return {
		allocatedPercent: Math.round(total * 1e3) / 1e3,
		unallocatedPercent: Math.max(0, 100 - total)
	};
}
function allocateIncome(income, rules) {
	if (rules.reduce((sum, r) => sum + Number(r.percentage), 0) > 100.000001) throw new Error("Active allocations exceed confirmed income.");
	const cents = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
	const rows = rules.map((r) => ({
		category_id: r.category_id,
		percentage: Number(r.percentage),
		amount: cents(income * Number(r.percentage) / 100)
	}));
	return {
		rows,
		allocated: cents(rows.reduce((sum, r) => sum + r.amount, 0)),
		unallocated: cents(income - rows.reduce((sum, r) => sum + r.amount, 0))
	};
}
// src/pages/api/finance.ts
var finance_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var dateOnly = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to manage finances." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	if (body.action === "category") {
		const name = typeof body.name === "string" ? body.name.trim() : "";
		const kind = body.kind;
		if (!name || name.length > 100 || ![
			"income",
			"expense",
			"savings",
			"account",
			"transfer"
		].includes(kind)) return Response.json({ error: "Enter a category name and valid category type." }, { status: 400 });
		const { data, error } = await supabase.from("financial_categories").insert({
			user_id: user.id,
			name,
			kind,
			color: typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color) ? body.color : "#4b8a68"
		}).select("id,name,kind,color,is_active").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to save category. Category names must be unique.") }, { status: 400 });
		return Response.json({ category: data }, { status: 201 });
	}
	if (body.action === "transaction") {
		const amount = Number(body.amount);
		const kind = body.transaction_type;
		if (!Number.isFinite(amount) || amount <= 0 || amount > 1e9 || ![
			"income",
			"expense",
			"deposit",
			"withdrawal",
			"transfer"
		].includes(kind)) return Response.json({ error: "Enter a positive amount and transaction type." }, { status: 400 });
		const categoryId = typeof body.category_id === "string" && body.category_id ? body.category_id : null;
		if (categoryId) {
			const { data: category } = await supabase.from("financial_categories").select("id,kind").eq("id", categoryId).eq("user_id", user.id).eq("is_active", true).maybeSingle();
			if (!category) return Response.json({ error: "Choose one of your active financial categories." }, { status: 400 });
			if (kind === "income" && category.kind !== "income" || kind === "expense" && category.kind !== "expense" || ["deposit", "withdrawal"].includes(kind) && !["savings", "account"].includes(category.kind)) return Response.json({ error: "The selected category type does not match this transaction." }, { status: 400 });
		}
		const currency = typeof body.currency === "string" && /^[A-Z]{3}$/.test(body.currency) ? body.currency : "LKR";
		const occurredAt = dateOnly(body.occurred_on) ? (/* @__PURE__ */ new Date(`${body.occurred_on}T12:00:00+05:30`)).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
		const { data, error } = await supabase.from("financial_transactions").insert({
			user_id: user.id,
			category_id: categoryId,
			transaction_type: kind,
			amount,
			currency,
			occurred_at: occurredAt,
			status: body.status === "pending" ? "pending" : "confirmed",
			description: typeof body.description === "string" ? body.description.trim().slice(0, 500) || null : null
		}).select("id,category_id,transaction_type,amount,currency,occurred_at,status,description").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to save transaction.") }, { status: 400 });
		return Response.json({ transaction: data }, { status: 201 });
	}
	if (body.action === "allocation-rule") {
		const categoryId = typeof body.category_id === "string" ? body.category_id : "";
		const percentage = Number(body.percentage);
		const start = dateOnly(body.effective_from) ? body.effective_from : null;
		if (!categoryId || !Number.isFinite(percentage) || !start || percentage < 0 || percentage > 100) return Response.json({ error: "Choose a category, effective date, and percentage from 0 to 100." }, { status: 400 });
		const { data: category } = await supabase.from("financial_categories").select("id,kind").eq("id", categoryId).eq("user_id", user.id).eq("is_active", true).maybeSingle();
		if (!category || ![
			"savings",
			"account",
			"expense"
		].includes(category.kind)) return Response.json({ error: "Allocations require an active savings, account, or expense category." }, { status: 400 });
		const { data: rules } = await supabase.from("allocation_rules").select("id,category_id,percentage,effective_from").eq("user_id", user.id).lte("effective_from", start).or(`effective_to.is.null,effective_to.gte.${start}`);
		try {
			validateAllocationPercentages((rules ?? []).map((r) => ({
				category_id: r.category_id,
				percentage: Number(r.percentage)
			})), {
				category_id: categoryId,
				percentage
			});
		} catch (e) {
			return Response.json({ error: e instanceof Error ? e.message : "Invalid allocation percentage." }, { status: 400 });
		}
		const previous = (rules ?? []).filter((r) => r.category_id === categoryId).sort((a, b) => b.effective_from.localeCompare(a.effective_from))[0];
		if (previous && previous.effective_from === start) {
			const { data, error } = await supabase.from("allocation_rules").update({ percentage }).eq("id", previous.id).eq("user_id", user.id).select("id,category_id,percentage,basis,effective_from,effective_to").single();
			if (error) return Response.json({ error: databaseError(error, "Unable to update allocation rule.") }, { status: 400 });
			return Response.json({ rule: data });
		}
		if (previous) {
			const priorDate = /* @__PURE__ */ new Date(`${start}T00:00:00Z`);
			priorDate.setUTCDate(priorDate.getUTCDate() - 1);
			const { error } = await supabase.from("allocation_rules").update({ effective_to: priorDate.toISOString().slice(0, 10) }).eq("id", previous.id).eq("user_id", user.id);
			if (error) return Response.json({ error: databaseError(error, "Unable to close previous allocation rule.") }, { status: 400 });
		}
		const { data, error } = await supabase.from("allocation_rules").insert({
			user_id: user.id,
			category_id: categoryId,
			percentage,
			basis: "confirmed_income",
			effective_from: start
		}).select("id,category_id,percentage,basis,effective_from,effective_to").single();
		if (error) return Response.json({ error: databaseError(error, "Unable to save allocation rule.") }, { status: 400 });
		return Response.json({ rule: data }, { status: 201 });
	}
	if (body.action === "allocate") {
		const month = dateOnly(body.period_start) ? body.period_start : "";
		if (!/^\d{4}-\d{2}-01$/.test(month)) return Response.json({ error: "Choose the first day of a month." }, { status: 400 });
		const [year, monthNum] = month.split("-").map(Number);
		const nextStart = new Date(Date.UTC(year, monthNum, 1)).toISOString().slice(0, 10);
		new Date(Date.UTC(year, monthNum, 0)).toISOString().slice(0, 10);
		const from = `${month}T00:00:00+05:30`;
		const to = `${nextStart}T00:00:00+05:30`;
		const [{ data: incomeRows, error: incomeError }, { data: rules, error: rulesError }] = await Promise.all([supabase.from("financial_transactions").select("amount").eq("user_id", user.id).eq("transaction_type", "income").eq("status", "confirmed").gte("occurred_at", from).lt("occurred_at", to), supabase.from("allocation_rules").select("category_id,percentage,effective_from,effective_to").eq("user_id", user.id).lte("effective_from", month).or(`effective_to.is.null,effective_to.gte.${month}`)]);
		if (incomeError || rulesError) return Response.json({ error: databaseError(incomeError ?? rulesError, "Unable to load income or allocation rules.") }, { status: 400 });
		const income = (incomeRows ?? []).reduce((sum, row) => sum + Number(row.amount), 0);
		let result;
		try {
			result = allocateIncome(income, (rules ?? []).map((r) => ({
				category_id: r.category_id,
				percentage: Number(r.percentage)
			})));
		} catch (e) {
			return Response.json({ error: e instanceof Error ? e.message : "Invalid allocation rules." }, { status: 400 });
		}
		const rows = result.rows.map((row) => ({
			user_id: user.id,
			category_id: row.category_id,
			period_start: month,
			basis_amount: income,
			allocated_amount: row.amount,
			rule_snapshot: {
				percentage: row.percentage,
				basis: "confirmed_income"
			}
		}));
		if (rows.length) {
			const { error } = await supabase.from("monthly_allocations").upsert(rows, { onConflict: "user_id,category_id,period_start" });
			if (error) return Response.json({ error: databaseError(error, "Unable to save monthly allocation snapshot.") }, { status: 400 });
		}
		return Response.json({
			income,
			...result,
			period_start: month
		});
	}
	return Response.json({ error: "Unsupported finance action." }, { status: 400 });
};
// \0virtual:astro:page:src/pages/api/finance@_@ts
var page = () => finance_exports;
export { page };
