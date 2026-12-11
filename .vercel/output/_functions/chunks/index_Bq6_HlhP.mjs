import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, CheckCircle2, CircleDollarSign, Clock3, Plus, Sparkles, Wallet } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { n as trackedMinutes } from "./work-time_BWxJbCO4.mjs";
// src/components/Dashboard.tsx
var time = (value) => new Intl.DateTimeFormat("en-LK", {
	timeZone: "Asia/Colombo",
	hour: "2-digit",
	minute: "2-digit",
	hour12: true
}).format(new Date(value));
var todayInColombo = () => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Colombo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(/* @__PURE__ */ new Date());
var dateLabel = new Intl.DateTimeFormat("en-LK", {
	timeZone: "Asia/Colombo",
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric"
}).format(/* @__PURE__ */ new Date());
new Intl.NumberFormat("en-LK", {
	style: "currency",
	currency: "LKR",
	maximumFractionDigits: 0
});
var hours = (minutes) => `${Math.floor(minutes / 60)}h ${Math.floor(minutes % 60)}m`;
function Dashboard({ data }) {
	const [attendance, setAttendance] = useState(data.attendance);
	const [completedWorkdays, setCompletedWorkdays] = useState(data.month.completedWorkdays);
	const [todayAlreadyCounted, setTodayAlreadyCounted] = useState(data.month.todayAlreadyCounted);
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState("");
	const punch = async (overrideAction) => {
		if (!data.connected || busy) return;
		setBusy(true);
		setMessage("");
		try {
			const action = overrideAction ?? (attendance && !attendance.checked_out_at ? "check-out" : attendance?.work_date === todayInColombo() ? "resume" : "check-in");
			const response = await fetch("/api/attendance", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ action })
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error ?? "Unable to save attendance.");
			setAttendance(result.attendance);
			setMessage(result.message);
			if (action === "check-out" && !todayAlreadyCounted) {
				setCompletedWorkdays((count) => count + 1);
				setTodayAlreadyCounted(true);
			}
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Unable to save attendance.");
		} finally {
			setBusy(false);
		}
	};
	const checkedIn = Boolean(attendance && !attendance.checked_out_at);
	const attendanceToday = attendance?.work_date === todayInColombo();
	const completedToday = Boolean(attendanceToday && attendance.checked_out_at);
	const visibleAttendance = checkedIn || attendanceToday ? attendance : null;
	const resumeAfterAccident = () => {
		if (window.confirm("Resume work now? The checkout will remain recorded, and a new timed session will start.")) punch("resume");
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "page-content",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "page-heading",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "eyebrow",
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "YOUR PERSONAL WORKSPACE"]
					}),
					/* @__PURE__ */ jsxs("h1", { children: ["Your day at a glance ", /* @__PURE__ */ jsx("span", {
						style: { fontSize: 19 },
						children: "✳"
					})] }),
					/* @__PURE__ */ jsxs("p", { children: [
						dateLabel,
						" ",
						/* @__PURE__ */ jsx("span", {
							style: { color: "#c4ccc8" },
							children: "·"
						}),
						" A clear view of work, time, and money."
					] })
				] }), /* @__PURE__ */ jsxs("div", {
					className: "heading-actions",
					children: [/* @__PURE__ */ jsxs("span", {
						className: "period-select",
						children: [/* @__PURE__ */ jsx(CalendarDays, { size: 13 }), " This month"]
					}), /* @__PURE__ */ jsxs("a", {
						className: "primary-button",
						href: "/tasks",
						children: [/* @__PURE__ */ jsx(Plus, { size: 14 }), " Add task"]
					})]
				})]
			}),
			!data.connected && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(Sparkles, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect your Supabase project to get started" }), /* @__PURE__ */ jsx("span", { children: "Your dashboard is ready. Add your project URL and anon key to load your private records." })] })]
				}), /* @__PURE__ */ jsxs("a", {
					className: "banner-action",
					href: "/settings",
					children: ["Configure connection ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 12 })]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "summary-grid",
				"aria-label": "Monthly summary",
				children: [
					/* @__PURE__ */ jsx(Metric, {
						title: "Attendance this month",
						value: data.connected ? hours(data.month.attendanceMinutes) : "—",
						note: "Completed attendance, less recorded breaks",
						icon: /* @__PURE__ */ jsx(Clock3, { size: 14 }),
						tone: "green"
					}),
					/* @__PURE__ */ jsx(Metric, {
						title: "Completed workdays",
						value: data.connected ? String(completedWorkdays) : "—",
						note: "Dates with checkout this month",
						icon: /* @__PURE__ */ jsx(CalendarDays, { size: 14 }),
						tone: "green"
					}),
					/* @__PURE__ */ jsx(Metric, {
						title: "Task time tracked",
						value: data.connected ? hours(data.month.taskMinutes) : "—",
						note: "Tracked separately from attendance",
						icon: /* @__PURE__ */ jsx(CheckCircle2, { size: 14 }),
						tone: "blue"
					}),
					/* @__PURE__ */ jsx(Metric, {
						title: "Expected net salary",
						value: data.month.netSalary === null ? "—" : moneyFor(data.month.netSalary, data.currency),
						note: data.month.netSalary === null ? "No salary records for this month" : `${moneyFor(data.month.received, data.currency)} confirmed received`,
						icon: /* @__PURE__ */ jsx(CircleDollarSign, { size: 14 }),
						tone: "gold"
					}),
					/* @__PURE__ */ jsx(Metric, {
						title: "Salary outstanding",
						value: data.month.netSalary === null ? "—" : moneyFor(data.month.outstanding, data.currency),
						note: "Only verified payments count",
						icon: /* @__PURE__ */ jsx(Wallet, { size: 14 }),
						tone: "purple"
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "dashboard-grid",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-title",
							children: [/* @__PURE__ */ jsx(CalendarDays, {
								size: 14,
								className: "panel-title-icon"
							}), " Today’s schedule"]
						}), /* @__PURE__ */ jsxs("a", {
							className: "panel-action",
							href: "/schedule",
							children: ["View schedule ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 11 })]
						})]
					}), /* @__PURE__ */ jsx("div", {
						className: "panel-body",
						children: data.schedules.length ? data.schedules.map((item, i) => /* @__PURE__ */ jsxs("div", {
							className: "schedule-item",
							children: [
								/* @__PURE__ */ jsx("div", {
									className: "schedule-time",
									children: time(item.starts_at)
								}),
								/* @__PURE__ */ jsx("div", { className: `schedule-rule ${i % 2 ? "blue" : "green"}` }),
								/* @__PURE__ */ jsxs("div", {
									className: "schedule-copy",
									children: [/* @__PURE__ */ jsx("strong", { children: item.title }), /* @__PURE__ */ jsxs("span", { children: [
										time(item.starts_at),
										" – ",
										time(item.ends_at)
									] })]
								}),
								/* @__PURE__ */ jsx("span", {
									className: "schedule-tag",
									children: item.category ?? "Work"
								})
							]
						}, item.id)) : /* @__PURE__ */ jsxs("div", {
							className: "schedule-empty",
							children: [/* @__PURE__ */ jsx("strong", { children: "Your day is open" }), /* @__PURE__ */ jsx("span", { children: data.connected ? "No schedules planned for today." : "Schedules you create will appear here." })]
						})
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "panel",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-title",
							children: [/* @__PURE__ */ jsx(Clock3, {
								size: 14,
								className: "panel-title-icon"
							}), " Attendance"]
						}), /* @__PURE__ */ jsx("span", {
							className: "live-label",
							children: "Today"
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "panel-body attendance-panel",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "attendance-state",
								children: [/* @__PURE__ */ jsxs("span", {
									className: `status-pill ${checkedIn ? "live" : ""}`,
									children: [/* @__PURE__ */ jsx("i", { className: "state-dot" }), checkedIn ? attendanceToday ? "Currently working" : "Open session" : completedToday ? "Date complete" : attendanceToday ? "Session completed" : "Not started"]
								}), /* @__PURE__ */ jsx("span", {
									className: "live-label",
									children: "Sri Lanka time"
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "attendance-stats",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "attendance-stat",
									children: [/* @__PURE__ */ jsx("span", { children: "CHECK IN" }), /* @__PURE__ */ jsx("strong", { children: visibleAttendance ? time(visibleAttendance.checked_in_at) : "— — : — —" })]
								}), /* @__PURE__ */ jsxs("div", {
									className: "attendance-stat",
									children: [/* @__PURE__ */ jsx("span", { children: "CHECK OUT" }), /* @__PURE__ */ jsx("strong", { children: visibleAttendance?.checked_out_at ? time(visibleAttendance.checked_out_at) : "— — : — —" })]
								})]
							}),
							/* @__PURE__ */ jsx("button", {
								className: "attendance-button",
								disabled: !data.connected || busy || completedToday,
								onClick: () => void punch(),
								children: busy ? "Saving…" : checkedIn ? "Check out" : completedToday ? `Date complete · ${time(attendance.checked_out_at)}` : "Check in"
							}),
							completedToday && /* @__PURE__ */ jsx("button", {
								className: "attendance-resume",
								disabled: !data.connected || busy,
								onClick: resumeAfterAccident,
								children: "Accidentally checked out? Resume work"
							}),
							message && /* @__PURE__ */ jsx("p", {
								role: "status",
								className: "attendance-footnote",
								children: message
							}),
							/* @__PURE__ */ jsx("p", {
								className: "attendance-footnote",
								children: "Attendance time and task time are tracked separately."
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "lower-grid",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-title",
							children: [/* @__PURE__ */ jsx(BriefcaseBusiness, {
								size: 14,
								className: "panel-title-icon"
							}), " Priority tasks"]
						}), /* @__PURE__ */ jsxs("a", {
							className: "panel-action",
							href: "/tasks",
							children: ["View all ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 11 })]
						})]
					}), /* @__PURE__ */ jsx("div", {
						className: "panel-body",
						children: data.tasks.length ? /* @__PURE__ */ jsxs("table", {
							className: "task-table",
							children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsx("th", { children: "TASK" }),
								/* @__PURE__ */ jsx("th", { children: "PRIORITY" }),
								/* @__PURE__ */ jsx("th", { children: "DUE DATE" }),
								/* @__PURE__ */ jsx("th", { children: "STATUS" })
							] }) }), /* @__PURE__ */ jsx("tbody", { children: data.tasks.map((task) => /* @__PURE__ */ jsxs("tr", { children: [
								/* @__PURE__ */ jsxs("td", { children: [/* @__PURE__ */ jsx("div", {
									className: "task-title",
									children: task.title
								}), /* @__PURE__ */ jsx("div", {
									className: "task-sub",
									children: "Personal workspace"
								})] }),
								/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsxs("span", {
									className: `priority ${task.priority}`,
									children: [/* @__PURE__ */ jsx("i", {}), task.priority]
								}) }),
								/* @__PURE__ */ jsx("td", { children: task.due_date ?? "—" }),
								/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
									className: `task-status ${task.status === "in_progress" ? "progress" : ""}`,
									children: task.status.replace("_", " ")
								}) })
							] }, task.id)) })]
						}) : /* @__PURE__ */ jsx("div", {
							className: "tasks-empty",
							children: data.connected ? "No active tasks. Add one to organize your day." : "Your active tasks will appear here once connected."
						})
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "panel",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-title",
							children: [/* @__PURE__ */ jsx(Wallet, {
								size: 14,
								className: "panel-title-icon"
							}), " Financial snapshot"]
						}), /* @__PURE__ */ jsx("span", {
							className: "today-date",
							children: "This month"
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "panel-body",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "money-list",
							children: [
								/* @__PURE__ */ jsx(Money, {
									label: "Income received",
									value: data.connected ? moneyFor(data.month.income, data.currency) : "—",
									tone: "green"
								}),
								/* @__PURE__ */ jsx(Money, {
									label: "Monthly expenses",
									value: data.connected ? moneyFor(data.month.expenses, data.currency) : "—",
									tone: "red"
								}),
								/* @__PURE__ */ jsx(Money, {
									label: "Savings deposits this month",
									value: data.connected ? moneyFor(data.month.savings, data.currency) : "—",
									tone: "blue"
								}),
								/* @__PURE__ */ jsx(Money, {
									label: "Unallocated income",
									value: "—",
									tone: "gold"
								})
							]
						}), /* @__PURE__ */ jsx("div", {
							className: "empty-footnote",
							children: "Confirmed transactions only · outstanding salary is excluded from available funds."
						})]
					})]
				})]
			})
		]
	});
}
function Metric({ title, value, suffix, note, icon, tone }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "summary-card",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "card-top",
				children: [/* @__PURE__ */ jsx("span", { children: title }), /* @__PURE__ */ jsx("span", {
					className: `metric-icon ${tone}`,
					children: icon
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "metric-value",
				children: [value, suffix && /* @__PURE__ */ jsx("span", {
					className: "metric-suffix",
					children: suffix
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "metric-note",
				children: note
			})
		]
	});
}
function Money({ label, value, tone }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "money-row",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "money-label",
			children: [/* @__PURE__ */ jsx("span", { className: `money-marker ${tone === "green" ? "" : tone}` }), label]
		}), /* @__PURE__ */ jsx("div", {
			className: "money-value muted",
			children: value
		})]
	});
}
function moneyFor(amount, currency) {
	try {
		return new Intl.NumberFormat("en-LK", {
			style: "currency",
			currency,
			maximumFractionDigits: 0
		}).format(amount);
	} catch {
		return `${currency} ${amount.toFixed(0)}`;
	}
}
// src/pages/index.astro
var pages_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => ""
});
createAstro("http://localhost:4321");
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let records = {
		attendance: null,
		tasks: [],
		schedules: [],
		month: {
			attendanceMinutes: 0,
			completedWorkdays: 0,
			todayAlreadyCounted: false,
			taskMinutes: 0,
			netSalary: null,
			received: 0,
			outstanding: 0,
			income: 0,
			expenses: 0,
			savings: 0
		},
		currency: "LKR"
	};
	let connected = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		if (user) {
			connected = true;
			const day = new Intl.DateTimeFormat("en-CA", {
				timeZone: "Asia/Colombo",
				year: "numeric",
				month: "2-digit",
				day: "2-digit"
			}).format(/* @__PURE__ */ new Date());
			const monthStart = `${day.slice(0, 7)}-01`;
			const monthEnd = new Date((/* @__PURE__ */ new Date(`${monthStart}T00:00:00+05:30`)).getTime() + 3024e6);
			const nextMonthStart = new Intl.DateTimeFormat("en-CA", {
				timeZone: "Asia/Colombo",
				year: "numeric",
				month: "2-digit"
			}).format(monthEnd) + "-01";
			const monthStartIso = `${monthStart}T00:00:00+05:30`;
			const nextMonthIso = `${nextMonthStart}T00:00:00+05:30`;
			const [attendance, openAttendance, tasks, schedules, monthAttendance, timeEntries, salaryRecords, transactions, profile] = await Promise.all([
				supabase.from("attendance_records").select("work_date,checked_in_at,checked_out_at").eq("user_id", user.id).eq("work_date", day).order("checked_in_at", { ascending: false }).limit(1).maybeSingle(),
				supabase.from("attendance_records").select("work_date,checked_in_at,checked_out_at").eq("user_id", user.id).is("checked_out_at", null).order("checked_in_at", { ascending: false }).limit(1).maybeSingle(),
				supabase.from("tasks").select("id,title,status,priority,due_date").eq("user_id", user.id).not("status", "in", "(\"completed\",\"cancelled\")").order("due_date", { ascending: true }).limit(5),
				supabase.from("work_schedules").select("id,title,starts_at,ends_at,category:work_categories(name)").eq("user_id", user.id).gte("starts_at", `${day}T00:00:00`).lt("starts_at", `${day}T23:59:59`).order("starts_at").limit(4),
				supabase.from("attendance_records").select("work_date,checked_in_at,checked_out_at,attendance_breaks(started_at,ended_at)").eq("user_id", user.id).gte("work_date", monthStart).lt("work_date", nextMonthStart),
				supabase.from("task_time_entries").select("duration_minutes,started_at,ended_at").eq("user_id", user.id).gte("entry_date", monthStart).lt("entry_date", nextMonthStart),
				supabase.from("salary_records").select("net_amount,salary_payments(amount,status)").eq("user_id", user.id).gte("period_start", monthStart).lt("period_start", nextMonthStart),
				supabase.from("financial_transactions").select("amount,transaction_type").eq("user_id", user.id).eq("status", "confirmed").gte("occurred_at", monthStartIso).lt("occurred_at", nextMonthIso),
				supabase.from("profiles").select("currency").eq("id", user.id).maybeSingle()
			]);
			const attendanceMinutes = (monthAttendance.data ?? []).reduce((total, row) => {
				if (!row.checked_out_at) return total;
				const raw = Math.max(0, new Date(row.checked_out_at).getTime() - new Date(row.checked_in_at).getTime()) / 6e4;
				const breaks = (row.attendance_breaks ?? []).reduce((subtotal, b) => subtotal + (b.ended_at ? Math.max(0, new Date(b.ended_at).getTime() - new Date(b.started_at).getTime()) / 6e4 : 0), 0);
				return total + Math.max(0, raw - breaks);
			}, 0);
			const completedWorkdays = new Set((monthAttendance.data ?? []).filter((row) => Boolean(row.checked_out_at)).map((row) => row.work_date)).size;
			const todayAlreadyCounted = (monthAttendance.data ?? []).some((row) => row.work_date === day && Boolean(row.checked_out_at));
			const salaryData = salaryRecords.data ?? [];
			const netSalary = salaryData.reduce((sum, row) => sum + Number(row.net_amount), 0);
			const received = salaryData.reduce((sum, row) => sum + (row.salary_payments ?? []).filter((p) => p.status === "confirmed").reduce((s, p) => s + Number(p.amount), 0), 0);
			const transactionData = transactions.data ?? [];
			records = {
				attendance: openAttendance.data ?? attendance.data,
				tasks: tasks.data ?? [],
				schedules: (schedules.data ?? []).map((s) => ({
					...s,
					category: s.category?.name ?? null
				})),
				currency: profile.data?.currency ?? "LKR",
				month: {
					attendanceMinutes,
					completedWorkdays,
					todayAlreadyCounted,
					taskMinutes: trackedMinutes(timeEntries.data ?? []),
					netSalary: salaryData.length ? netSalary : null,
					received,
					outstanding: Math.max(0, netSalary - received),
					income: transactionData.filter((t) => t.transaction_type === "income").reduce((s, t) => s + Number(t.amount), 0),
					expenses: transactionData.filter((t) => t.transaction_type === "expense").reduce((s, t) => s + Number(t.amount), 0),
					savings: transactionData.filter((t) => t.transaction_type === "deposit").reduce((s, t) => s + Number(t.amount), 0)
				}
			};
		}
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Overview · FTracking",
		"section": "Overview"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "Dashboard", Dashboard, {
		"client:load": true,
		"data": {
			...records,
			connected
		},
		"client:component-hydration": "load",
		"client:component-path": "@/components/Dashboard",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/index.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/index.astro";
// \0virtual:astro:page:src/pages/index@_@astro
var page = () => pages_exports;
export { page };
