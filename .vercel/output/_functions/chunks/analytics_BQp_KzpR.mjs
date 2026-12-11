import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useMemo } from "react";
import { ChartNoAxesCombined, CircleDollarSign, Clock3, Wallet } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { n as trackedMinutes } from "./work-time_BWxJbCO4.mjs";
// src/components/AnalyticsPanel.tsx
var labels = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
var money = (n, c) => {
	try {
		return new Intl.NumberFormat("en-LK", {
			style: "currency",
			currency: c,
			maximumFractionDigits: 0
		}).format(n);
	} catch {
		return `${c} ${Math.round(n)}`;
	}
};
function AnalyticsPanel({ months, year, currency, enabled }) {
	const totals = useMemo(() => months.reduce((a, m) => ({
		attendance: a.attendance + m.attendance,
		task: a.task + m.task,
		income: a.income + m.income,
		expenses: a.expenses + m.expenses,
		salary: a.salary + m.salary,
		received: a.received + m.received
	}), {
		attendance: 0,
		task: 0,
		income: 0,
		expenses: 0,
		salary: 0,
		received: 0
	}), [months]);
	return /* @__PURE__ */ jsxs("div", {
		className: "page-content",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "page-heading",
				children: /* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "eyebrow",
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "ANALYTICS"]
					}),
					/* @__PURE__ */ jsx("h1", { children: "Work & financial analytics" }),
					/* @__PURE__ */ jsxs("p", { children: [
						"Monthly patterns from your saved records for ",
						year,
						"."
					] })
				] })
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(ChartNoAxesCombined, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to see analytics" }), /* @__PURE__ */ jsx("span", { children: "Charts are calculated from actual attendance, task, salary, and transaction records." })] })]
				}), /* @__PURE__ */ jsx("a", {
					className: "banner-action",
					href: "/login",
					children: "Sign in →"
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "analytics-kpis",
				children: [
					/* @__PURE__ */ jsx(AnalyticMetric, {
						icon: /* @__PURE__ */ jsx(Clock3, { size: 14 }),
						title: "Attendance hours",
						value: `${(totals.attendance / 60).toFixed(1)}h`,
						subtitle: "Completed sessions less breaks"
					}),
					/* @__PURE__ */ jsx(AnalyticMetric, {
						icon: /* @__PURE__ */ jsx(ChartNoAxesCombined, { size: 14 }),
						title: "Task hours",
						value: `${(totals.task / 60).toFixed(1)}h`,
						subtitle: "Tracked separately"
					}),
					/* @__PURE__ */ jsx(AnalyticMetric, {
						icon: /* @__PURE__ */ jsx(CircleDollarSign, { size: 14 }),
						title: "Confirmed income",
						value: money(totals.income, currency),
						subtitle: `${money(totals.expenses, currency)} confirmed expenses`
					}),
					/* @__PURE__ */ jsx(AnalyticMetric, {
						icon: /* @__PURE__ */ jsx(Wallet, { size: 14 }),
						title: "Salary received",
						value: money(totals.received, currency),
						subtitle: `${money(totals.salary, currency)} expected net in records`
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "analytics-charts",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel chart-panel",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsx("div", {
							className: "panel-title",
							children: "Monthly work hours"
						}), /* @__PURE__ */ jsx("span", {
							className: "history-count",
							children: "Attendance vs task-tracked"
						})]
					}), /* @__PURE__ */ jsx(BarChart, {
						months,
						left: "attendance",
						right: "task",
						currency,
						title: "Monthly work hours comparison"
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "panel chart-panel",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsx("div", {
							className: "panel-title",
							children: "Money flow"
						}), /* @__PURE__ */ jsx("span", {
							className: "history-count",
							children: "Confirmed income vs expenses"
						})]
					}), /* @__PURE__ */ jsx(BarChart, {
						months,
						left: "income",
						right: "expenses",
						currency,
						title: "Monthly confirmed income and expenses",
						monetary: true
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "panel analytics-table",
				children: [/* @__PURE__ */ jsx("div", {
					className: "panel-header",
					children: /* @__PURE__ */ jsx("div", {
						className: "panel-title",
						children: "Monthly breakdown"
					})
				}), /* @__PURE__ */ jsx("div", {
					className: "history-scroll",
					children: /* @__PURE__ */ jsxs("table", {
						className: "history-table",
						children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", { children: "MONTH" }),
							/* @__PURE__ */ jsx("th", { children: "ATTENDANCE" }),
							/* @__PURE__ */ jsx("th", { children: "TASK TIME" }),
							/* @__PURE__ */ jsx("th", { children: "INCOME" }),
							/* @__PURE__ */ jsx("th", { children: "EXPENSES" }),
							/* @__PURE__ */ jsx("th", { children: "SALARY RECEIVED" })
						] }) }), /* @__PURE__ */ jsx("tbody", { children: months.map((m) => /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("td", { children: labels[m.month - 1] }),
							/* @__PURE__ */ jsxs("td", { children: [(m.attendance / 60).toFixed(1), "h"] }),
							/* @__PURE__ */ jsxs("td", { children: [(m.task / 60).toFixed(1), "h"] }),
							/* @__PURE__ */ jsx("td", { children: money(m.income, currency) }),
							/* @__PURE__ */ jsx("td", { children: money(m.expenses, currency) }),
							/* @__PURE__ */ jsx("td", { children: money(m.received, currency) })
						] }, m.month)) })]
					})
				})]
			})
		]
	});
}
function AnalyticMetric({ icon, title, value, subtitle }) {
	return /* @__PURE__ */ jsxs("article", {
		className: "panel analytic-metric",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "analytic-icon",
				children: icon
			}),
			/* @__PURE__ */ jsx("small", { children: title }),
			/* @__PURE__ */ jsx("strong", { children: value }),
			/* @__PURE__ */ jsx("span", {
				className: "analytic-subtitle",
				children: subtitle
			})
		]
	});
}
function BarChart({ months, left, right, currency, title, monetary = false }) {
	const max = Math.max(1, ...months.flatMap((m) => [Number(m[left]), Number(m[right])])) * 1.12, width = 720, height = 220, top = 15, chartHeight = 170, group = width / 12, barWidth = 11;
	const display = (n) => monetary ? new Intl.NumberFormat("en", {
		notation: "compact",
		maximumFractionDigits: 1
	}).format(n) : `${(n / 60).toFixed(0)}h`;
	return /* @__PURE__ */ jsxs("div", {
		className: "chart-wrap",
		children: [/* @__PURE__ */ jsxs("svg", {
			viewBox: `0 0 ${width} ${height}`,
			role: "img",
			"aria-label": title,
			children: [
				/* @__PURE__ */ jsx("title", { children: title }),
				/* @__PURE__ */ jsx("desc", { children: "Bars compare each month using actual saved records. Blank months show zero." }),
				[
					0,
					.25,
					.5,
					.75,
					1
				].map((tick, i) => {
					const y = top + chartHeight * (1 - tick);
					return /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("line", {
						x1: "34",
						x2: 715,
						y1: y,
						y2: y,
						stroke: "#edf1ee",
						strokeWidth: "1"
					}), /* @__PURE__ */ jsx("text", {
						x: "28",
						y: y + 3,
						textAnchor: "end",
						fill: "#9aa59f",
						fontSize: "8",
						children: display(max * tick)
					})] }, i);
				}),
				months.map((m, i) => {
					const x = 42 + i * group + group / 2;
					const h1 = Number(m[left]) / max * chartHeight;
					const h2 = Number(m[right]) / max * chartHeight;
					return /* @__PURE__ */ jsxs("g", { children: [
						/* @__PURE__ */ jsx("rect", {
							x: x - barWidth - 1,
							y: 185 - h1,
							width: barWidth,
							height: h1,
							rx: "2",
							fill: "#5e9a73"
						}),
						/* @__PURE__ */ jsx("rect", {
							x: x + 1,
							y: 185 - h2,
							width: barWidth,
							height: h2,
							rx: "2",
							fill: "#86a9c0"
						}),
						/* @__PURE__ */ jsx("text", {
							x,
							y: 208,
							textAnchor: "middle",
							fill: "#87938c",
							fontSize: "8",
							children: labels[i]
						})
					] }, m.month);
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "chart-legend",
			children: [/* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("i", { className: "legend-green" }), left === "attendance" ? "Attendance hours" : "Income"] }), /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("i", { className: "legend-blue" }), right === "task" ? "Task hours" : "Expenses"] })]
		})]
	});
}
// src/pages/analytics.astro
var analytics_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Analytics,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Analytics = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Analytics;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	const start = `${year}-01-01`;
	const end = `${year + 1}-01-01`;
	const months = Array.from({ length: 12 }, (_, i) => ({
		month: i + 1,
		attendance: 0,
		task: 0,
		income: 0,
		expenses: 0,
		salary: 0,
		received: 0
	}));
	let currency = "LKR";
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const [a, t, f, s, p] = await Promise.all([
			supabase.from("attendance_records").select("work_date,checked_in_at,checked_out_at,attendance_breaks(started_at,ended_at)").eq("user_id", user.id).gte("work_date", start).lt("work_date", end),
			supabase.from("task_time_entries").select("entry_date,duration_minutes,started_at,ended_at").eq("user_id", user.id).gte("entry_date", start).lt("entry_date", end),
			supabase.from("financial_transactions").select("occurred_at,amount,transaction_type").eq("user_id", user.id).eq("status", "confirmed").gte("occurred_at", `${start}T00:00:00+05:30`).lt("occurred_at", `${end}T00:00:00+05:30`),
			supabase.from("salary_records").select("period_start,net_amount,salary_payments(amount,status)").eq("user_id", user.id).gte("period_start", start).lt("period_start", end),
			supabase.from("profiles").select("currency").eq("id", user.id).maybeSingle()
		]);
		currency = p.data?.currency ?? "LKR";
		for (const row of a.data ?? []) {
			if (!row.checked_out_at) continue;
			const index = Number(row.work_date.slice(5, 7)) - 1;
			if (index < 0 || index > 11) continue;
			const gross = (new Date(row.checked_out_at).getTime() - new Date(row.checked_in_at).getTime()) / 6e4;
			const breaks = (row.attendance_breaks ?? []).reduce((sum, b) => sum + (b.ended_at ? (new Date(b.ended_at).getTime() - new Date(b.started_at).getTime()) / 6e4 : 0), 0);
			months[index].attendance += Math.max(0, gross - breaks);
		}
		for (let m = 1; m <= 12; m++) {
			const inMonth = (t.data ?? []).filter((x) => Number(x.entry_date.slice(5, 7)) === m);
			months[m - 1].task = trackedMinutes(inMonth);
		}
		for (const row of f.data ?? []) {
			const i = Number(row.occurred_at.slice(5, 7)) - 1;
			if (row.transaction_type === "income") months[i].income += Number(row.amount);
			if (row.transaction_type === "expense") months[i].expenses += Number(row.amount);
		}
		for (const row of s.data ?? []) {
			const i = Number(row.period_start.slice(5, 7)) - 1;
			months[i].salary += Number(row.net_amount);
			months[i].received += (row.salary_payments ?? []).filter((x) => x.status === "confirmed").reduce((sum, x) => sum + Number(x.amount), 0);
		}
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Analytics · FTracking",
		"section": "Analytics"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "AnalyticsPanel", AnalyticsPanel, {
		"client:load": true,
		"months": months,
		"year": year,
		"currency": currency,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/AnalyticsPanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/analytics.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/analytics.astro";
var $$url = "/analytics";
// \0virtual:astro:page:src/pages/analytics@_@astro
var page = () => analytics_exports;
export { page };
