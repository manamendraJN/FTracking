import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useMemo, useState } from "react";
import { ArrowDownLeft, ChartPie, Plus, Wallet } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/components/FinancePanel.tsx
var today = () => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Colombo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(/* @__PURE__ */ new Date());
var fmt = (n, currency) => {
	try {
		return new Intl.NumberFormat("en-LK", {
			style: "currency",
			currency,
			maximumFractionDigits: 2
		}).format(n);
	} catch {
		return `${currency} ${n.toFixed(2)}`;
	}
};
function FinancePanel({ categories: initialCategories, transactions: initialTransactions, rules: initialRules, allocations: initialAllocations, currency, enabled }) {
	const [categories, setCategories] = useState(initialCategories);
	const [transactions, setTransactions] = useState(initialTransactions);
	const [rules, setRules] = useState(initialRules);
	const [allocations, setAllocations] = useState(initialAllocations);
	const [categoryForm, setCategoryForm] = useState(false);
	const [transactionForm, setTransactionForm] = useState(false);
	const [allocationForm, setAllocationForm] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [allocationResult, setAllocationResult] = useState(null);
	const active = categories.filter((c) => c.is_active);
	const [type, setType] = useState("expense");
	const allowedCategories = active.filter((c) => type === "income" ? c.kind === "income" : type === "expense" ? c.kind === "expense" : ["deposit", "withdrawal"].includes(type) ? ["savings", "account"].includes(c.kind) : true);
	const monthStart = `${today().slice(0, 7)}-01`;
	const monthTransactions = transactions.filter((t) => t.occurred_at.slice(0, 7) === monthStart.slice(0, 7) && t.status === "confirmed");
	const totals = useMemo(() => ({
		income: monthTransactions.filter((t) => t.transaction_type === "income").reduce((s, t) => s + Number(t.amount), 0),
		expenses: monthTransactions.filter((t) => t.transaction_type === "expense").reduce((s, t) => s + Number(t.amount), 0),
		savings: monthTransactions.filter((t) => ["deposit", "withdrawal"].includes(t.transaction_type)).reduce((s, t) => s + (t.transaction_type === "deposit" ? 1 : -1) * Number(t.amount), 0)
	}), [transactions, monthStart]);
	const call = async (body) => {
		const r = await fetch("/api/finance", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		});
		const data = await r.json();
		if (!r.ok) throw new Error(data.error ?? "Finance operation failed.");
		return data;
	};
	const submit = async (form, action) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		const values = Object.fromEntries(f.entries());
		try {
			const data = await call({
				action,
				...values,
				amount: values.amount ? Number(values.amount) : void 0,
				percentage: values.percentage ? Number(values.percentage) : void 0,
				status: values.status === "pending" ? "pending" : "confirmed"
			});
			if (action === "category") setCategories((old) => [...old, data.category].sort((a, b) => a.name.localeCompare(b.name)));
			if (action === "transaction") setTransactions((old) => [data.transaction, ...old].sort((a, b) => b.occurred_at.localeCompare(a.occurred_at)));
			if (action === "allocation-rule") setRules((old) => [data.rule, ...old]);
			form.reset();
			setCategoryForm(false);
			setTransactionForm(false);
			setAllocationForm(false);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to save financial record.");
		} finally {
			setBusy(false);
		}
	};
	const generateAllocation = async () => {
		setBusy(true);
		setError("");
		try {
			const data = await call({
				action: "allocate",
				period_start: monthStart
			});
			setAllocationResult(data);
			setAllocations((old) => [...data.rows.map((row) => ({
				id: `${data.period_start}-${row.category_id}`,
				category_id: row.category_id,
				period_start: data.period_start,
				basis_amount: data.income,
				allocated_amount: row.amount,
				rule_snapshot: { percentage: row.percentage }
			})), ...old.filter((a) => a.period_start !== monthStart)]);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to calculate allocations.");
		} finally {
			setBusy(false);
		}
	};
	const totalPercent = rules.filter((r) => r.effective_from <= today() && (!r.effective_to || r.effective_to >= today())).reduce((s, r) => s + Number(r.percentage), 0);
	return /* @__PURE__ */ jsxs("div", {
		className: "page-content",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "page-heading",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "eyebrow",
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "PERSONAL FINANCES"]
					}),
					/* @__PURE__ */ jsx("h1", { children: "Financial management" }),
					/* @__PURE__ */ jsx("p", { children: "Track confirmed income, expenses, savings movements, and allocations." })
				] }), /* @__PURE__ */ jsxs("div", {
					className: "heading-actions",
					children: [/* @__PURE__ */ jsxs("button", {
						className: "secondary-button",
						disabled: !enabled,
						onClick: () => setCategoryForm((v) => !v),
						children: [/* @__PURE__ */ jsx(Plus, { size: 12 }), "Category"]
					}), /* @__PURE__ */ jsxs("button", {
						className: "primary-button",
						disabled: !enabled,
						onClick: () => setTransactionForm((v) => !v),
						children: [/* @__PURE__ */ jsx(Plus, { size: 13 }), "Transaction"]
					})]
				})]
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(Wallet, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to track finances" }), /* @__PURE__ */ jsx("span", { children: "Only confirmed transactions count as actual received income." })] })]
				}), /* @__PURE__ */ jsx("a", {
					className: "banner-action",
					href: "/login",
					children: "Sign in →"
				})]
			}),
			error && /* @__PURE__ */ jsx("div", {
				className: "task-error",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "finance-summary",
				children: [
					/* @__PURE__ */ jsxs("article", {
						className: "panel finance-summary-item",
						children: [
							/* @__PURE__ */ jsx("span", { children: "Confirmed income this month" }),
							/* @__PURE__ */ jsx("strong", { children: fmt(totals.income, currency) }),
							/* @__PURE__ */ jsx("small", { children: "Verified transactions only" })
						]
					}),
					/* @__PURE__ */ jsxs("article", {
						className: "panel finance-summary-item",
						children: [
							/* @__PURE__ */ jsx("span", { children: "Expenses this month" }),
							/* @__PURE__ */ jsx("strong", { children: fmt(totals.expenses, currency) }),
							/* @__PURE__ */ jsx("small", { children: "Cancelled and pending excluded" })
						]
					}),
					/* @__PURE__ */ jsxs("article", {
						className: "panel finance-summary-item",
						children: [
							/* @__PURE__ */ jsx("span", { children: "Net savings movements" }),
							/* @__PURE__ */ jsx("strong", { children: fmt(totals.savings, currency) }),
							/* @__PURE__ */ jsx("small", { children: "Deposits less withdrawals this month" })
						]
					})
				]
			}),
			categoryForm && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					submit(e.currentTarget, "category");
				},
				children: [
					/* @__PURE__ */ jsx("h2", { children: "Financial category" }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Name", /* @__PURE__ */ jsx("input", {
							name: "name",
							maxLength: 100,
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Type", /* @__PURE__ */ jsxs("select", {
							name: "kind",
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "income",
									children: "Income"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "expense",
									children: "Expense"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "savings",
									children: "Savings"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "account",
									children: "Account"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "transfer",
									children: "Transfer"
								})
							]
						})] })]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Color", /* @__PURE__ */ jsx("input", {
						name: "color",
						type: "color",
						defaultValue: "#4b8a68"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							className: "secondary-button",
							type: "button",
							onClick: () => setCategoryForm(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: "Save category"
						})]
					})
				]
			}),
			transactionForm && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					submit(e.currentTarget, "transaction");
				},
				children: [
					/* @__PURE__ */ jsx("h2", { children: "Record a transaction" }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Type", /* @__PURE__ */ jsxs("select", {
							name: "transaction_type",
							value: type,
							onChange: (e) => setType(e.target.value),
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "income",
									children: "Income"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "expense",
									children: "Expense"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "deposit",
									children: "Savings deposit"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "withdrawal",
									children: "Savings withdrawal"
								})
							]
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Category", /* @__PURE__ */ jsxs("select", {
							name: "category_id",
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "Uncategorized"
							}), allowedCategories.map((c) => /* @__PURE__ */ jsx("option", {
								value: c.id,
								children: c.name
							}, c.id))]
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Amount", /* @__PURE__ */ jsx("input", {
							name: "amount",
							type: "number",
							min: "0.01",
							step: "0.01",
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Date", /* @__PURE__ */ jsx("input", {
							name: "occurred_on",
							type: "date",
							defaultValue: today(),
							required: true
						})] })]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Description", /* @__PURE__ */ jsx("input", {
						name: "description",
						maxLength: 500
					})] }),
					/* @__PURE__ */ jsxs("label", { children: ["Verification", /* @__PURE__ */ jsxs("select", {
						name: "status",
						children: [/* @__PURE__ */ jsx("option", {
							value: "confirmed",
							children: "Confirmed"
						}), /* @__PURE__ */ jsx("option", {
							value: "pending",
							children: "Pending verification"
						})]
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setTransactionForm(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: "Save transaction"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "finance-columns",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-title",
							children: [/* @__PURE__ */ jsx(ArrowDownLeft, {
								size: 14,
								className: "panel-title-icon"
							}), "Recent transactions"]
						}), /* @__PURE__ */ jsxs("span", {
							className: "history-count",
							children: [transactions.length, " records"]
						})]
					}), transactions.length ? /* @__PURE__ */ jsx("div", {
						className: "history-scroll",
						children: /* @__PURE__ */ jsxs("table", {
							className: "history-table",
							children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("th", { children: "DATE" }),
								/* @__PURE__ */ jsx("th", { children: "TRANSACTION" }),
								/* @__PURE__ */ jsx("th", { children: "CATEGORY" }),
								/* @__PURE__ */ jsx("th", { children: "AMOUNT" }),
								/* @__PURE__ */ jsx("th", { children: "STATUS" })
							] }) }), /* @__PURE__ */ jsx("tbody", { children: transactions.map((row) => {
								const cat = categories.find((c) => c.id === row.category_id);
								const positive = ["income", "deposit"].includes(row.transaction_type);
								return /* @__PURE__ */ jsxs("tr", { children: [
									/* @__PURE__ */ jsx("td", { children: row.occurred_at.slice(0, 10) }),
									/* @__PURE__ */ jsx("td", { children: row.description || row.transaction_type.replaceAll("_", " ") }),
									/* @__PURE__ */ jsx("td", { children: cat?.name ?? "Uncategorized" }),
									/* @__PURE__ */ jsxs("td", {
										className: positive ? "finance-positive" : "finance-negative",
										children: [positive ? "+" : "−", fmt(row.amount, row.currency)]
									}),
									/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
										className: `task-status ${row.status === "confirmed" ? "done" : ""}`,
										children: row.status
									}) })
								] }, row.id);
							}) })]
						})
					}) : /* @__PURE__ */ jsxs("div", {
						className: "schedule-empty",
						children: [
							/* @__PURE__ */ jsx(Wallet, { size: 18 }),
							/* @__PURE__ */ jsx("strong", { children: "No transactions yet" }),
							/* @__PURE__ */ jsx("span", { children: "Add an income, expense, or savings movement." })
						]
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "panel allocation-panel",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "panel-header",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "panel-title",
								children: [/* @__PURE__ */ jsx(ChartPie, {
									size: 14,
									className: "panel-title-icon"
								}), "Income allocation"]
							}), /* @__PURE__ */ jsx("button", {
								className: "panel-action",
								disabled: !enabled,
								onClick: () => setAllocationForm((v) => !v),
								children: "Set rule"
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "allocation-percent",
							children: [
								/* @__PURE__ */ jsxs("strong", { children: [totalPercent.toFixed(1), "%"] }),
								/* @__PURE__ */ jsx("span", { children: "of confirmed income allocated" }),
								/* @__PURE__ */ jsxs("i", { children: [(100 - totalPercent).toFixed(1), "% unallocated"] })
							]
						}),
						allocationForm && /* @__PURE__ */ jsxs("form", {
							className: "allocation-form",
							onSubmit: (e) => {
								e.preventDefault();
								submit(e.currentTarget, "allocation-rule");
							},
							children: [
								/* @__PURE__ */ jsxs("label", { children: ["Category", /* @__PURE__ */ jsxs("select", {
									name: "category_id",
									required: true,
									children: [/* @__PURE__ */ jsx("option", {
										value: "",
										children: "Choose category"
									}), active.filter((c) => [
										"savings",
										"account",
										"expense"
									].includes(c.kind)).map((c) => /* @__PURE__ */ jsx("option", {
										value: c.id,
										children: c.name
									}, c.id))]
								})] }),
								/* @__PURE__ */ jsxs("div", {
									className: "task-form-row",
									children: [/* @__PURE__ */ jsxs("label", { children: ["Percentage", /* @__PURE__ */ jsx("input", {
										name: "percentage",
										type: "number",
										min: "0",
										max: "100",
										step: "0.001",
										required: true
									})] }), /* @__PURE__ */ jsxs("label", { children: ["Effective from", /* @__PURE__ */ jsx("input", {
										name: "effective_from",
										type: "date",
										defaultValue: today(),
										required: true
									})] })]
								}),
								/* @__PURE__ */ jsx("button", {
									className: "primary-button",
									disabled: busy,
									children: "Save allocation rule"
								})
							]
						}),
						rules.length ? /* @__PURE__ */ jsx("div", {
							className: "allocation-rule-list",
							children: rules.filter((r) => !r.effective_to || r.effective_to >= today()).map((rule) => /* @__PURE__ */ jsxs("div", {
								className: "allocation-rule-row",
								children: [/* @__PURE__ */ jsx("span", { children: categories.find((c) => c.id === rule.category_id)?.name ?? "Category" }), /* @__PURE__ */ jsxs("strong", { children: [Number(rule.percentage).toFixed(1), "%"] })]
							}, rule.id))
						}) : /* @__PURE__ */ jsx("div", {
							className: "tasks-empty",
							children: "Add allocation rules to plan how confirmed income is split."
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "allocation-run",
							children: [/* @__PURE__ */ jsx("span", { children: "Base: actual confirmed income" }), /* @__PURE__ */ jsx("button", {
								className: "secondary-button",
								disabled: !enabled || rules.length === 0 || busy,
								onClick: () => void generateAllocation(),
								children: busy ? "Calculating…" : "Allocate this month"
							})]
						}),
						allocationResult && /* @__PURE__ */ jsxs("div", {
							className: "allocation-result",
							role: "status",
							children: [
								fmt(allocationResult.income, currency),
								" income → ",
								fmt(allocationResult.allocated, currency),
								" allocated, ",
								fmt(allocationResult.unallocated, currency),
								" unallocated."
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "panel monthly-allocation-history",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel-header",
					children: [/* @__PURE__ */ jsx("div", {
						className: "panel-title",
						children: "Saved monthly allocations"
					}), /* @__PURE__ */ jsxs("span", {
						className: "history-count",
						children: [allocations.length, " records"]
					})]
				}), allocations.length ? /* @__PURE__ */ jsx("div", {
					className: "history-scroll",
					children: /* @__PURE__ */ jsxs("table", {
						className: "history-table",
						children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", { children: "MONTH" }),
							/* @__PURE__ */ jsx("th", { children: "CATEGORY" }),
							/* @__PURE__ */ jsx("th", { children: "INCOME BASIS" }),
							/* @__PURE__ */ jsx("th", { children: "ALLOCATED" }),
							/* @__PURE__ */ jsx("th", { children: "RULE" })
						] }) }), /* @__PURE__ */ jsx("tbody", { children: allocations.map((a) => /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("td", { children: a.period_start }),
							/* @__PURE__ */ jsx("td", { children: categories.find((c) => c.id === a.category_id)?.name ?? "Category" }),
							/* @__PURE__ */ jsx("td", { children: fmt(a.basis_amount, currency) }),
							/* @__PURE__ */ jsx("td", { children: fmt(a.allocated_amount, currency) }),
							/* @__PURE__ */ jsxs("td", { children: [String(a.rule_snapshot?.percentage ?? "—"), "%"] })
						] }, a.id)) })]
					})
				}) : /* @__PURE__ */ jsx("div", {
					className: "tasks-empty",
					children: "Monthly allocation snapshots will be saved here."
				})]
			})
		]
	});
}
// src/pages/finances.astro
var finances_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Finances,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Finances = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Finances;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let categories = [];
	let transactions = [];
	let rules = [];
	let allocations = [];
	let currency = "LKR";
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		`${new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Colombo",
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(/* @__PURE__ */ new Date()).slice(0, 7)}`;
		const [c, t, r, a, p] = await Promise.all([
			supabase.from("financial_categories").select("id,name,kind,color,is_active").eq("user_id", user.id).order("name"),
			supabase.from("financial_transactions").select("id,category_id,transaction_type,amount,currency,occurred_at,status,description").eq("user_id", user.id).order("occurred_at", { ascending: false }).limit(200),
			supabase.from("allocation_rules").select("id,category_id,percentage,basis,effective_from,effective_to").eq("user_id", user.id).order("effective_from", { ascending: false }),
			supabase.from("monthly_allocations").select("id,category_id,period_start,basis_amount,allocated_amount,rule_snapshot").eq("user_id", user.id).order("period_start", { ascending: false }).limit(100),
			supabase.from("profiles").select("currency").eq("id", user.id).maybeSingle()
		]);
		categories = c.data ?? [];
		transactions = t.data ?? [];
		rules = r.data ?? [];
		allocations = a.data ?? [];
		currency = p.data?.currency ?? "LKR";
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Finances · FTracking",
		"section": "Financial management"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "FinancePanel", FinancePanel, {
		"client:load": true,
		"categories": categories,
		"transactions": transactions,
		"rules": rules,
		"allocations": allocations,
		"currency": currency,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/FinancePanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/finances.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/finances.astro";
var $$url = "/finances";
// \0virtual:astro:page:src/pages/finances@_@astro
var page = () => finances_exports;
export { page };
