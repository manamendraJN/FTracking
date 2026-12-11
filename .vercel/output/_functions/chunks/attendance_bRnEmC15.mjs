import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useState } from "react";
import { ArrowUpRight, CalendarDays, Clock3, LogIn, LogOut, PencilLine } from "lucide-react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/components/AttendancePanel.tsx
var todayInColombo = () => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Colombo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(/* @__PURE__ */ new Date());
var fmtDate = (value) => new Intl.DateTimeFormat("en-LK", {
	timeZone: "Asia/Colombo",
	weekday: "short",
	day: "numeric",
	month: "short",
	year: "numeric"
}).format(/* @__PURE__ */ new Date(`${value}T12:00:00+05:30`));
var fmtTime = (value) => value ? new Intl.DateTimeFormat("en-LK", {
	timeZone: "Asia/Colombo",
	hour: "2-digit",
	minute: "2-digit",
	hour12: true
}).format(new Date(value)) : "—";
var duration = (row) => {
	if (!row.checked_out_at) return "In progress";
	const minutes = Math.floor(Math.max(0, new Date(row.checked_out_at).getTime() - new Date(row.checked_in_at).getTime()) / 6e4);
	return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};
function AttendancePanel({ rows: initial, enabled, monthStats }) {
	const [rows, setRows] = useState(initial);
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [manualOpen, setManualOpen] = useState(false);
	const today = todayInColombo();
	const active = rows.find((row) => !row.checked_out_at);
	const lastToday = rows.filter((row) => row.work_date === today).sort((a, b) => b.checked_in_at.localeCompare(a.checked_in_at))[0];
	const dayComplete = Boolean(!active && lastToday?.checked_out_at);
	const send = async (action, extra = {}) => {
		setBusy(true);
		setError("");
		setMessage("");
		try {
			const r = await fetch("/api/attendance", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action,
					...extra
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error ?? "Could not update attendance.");
			setRows((old) => action === "check-out" ? old.map((item) => item.id === result.attendance.id ? result.attendance : item) : [result.attendance, ...old]);
			setMessage(result.message);
			if (action === "check-out" || action === "manual-entry") window.setTimeout(() => window.location.reload(), 300);
			return true;
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not update attendance.");
			return false;
		} finally {
			setBusy(false);
		}
	};
	const punch = () => send(active ? "check-out" : "check-in");
	const resumeAfterAccident = () => {
		if (window.confirm("Resume work now? The checkout will remain recorded, and a new timed session will start.")) send("resume");
	};
	const submitManual = async (form) => {
		const f = new FormData(form);
		if (await send("manual-entry", {
			work_date: f.get("work_date"),
			checked_in_time: f.get("checked_in_time"),
			checked_out_time: f.get("checked_out_time"),
			notes: f.get("notes")
		})) {
			form.reset();
			setManualOpen(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "page-content",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "page-heading",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "eyebrow",
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "WORK MANAGEMENT"]
					}),
					/* @__PURE__ */ jsx("h1", { children: "Attendance" }),
					/* @__PURE__ */ jsx("p", { children: "Check in to start work. Check out to complete the date. Manual entries are available for past sessions." })
				] }), /* @__PURE__ */ jsxs("div", {
					className: "heading-actions",
					children: [/* @__PURE__ */ jsxs("button", {
						className: "secondary-button",
						disabled: !enabled || busy,
						onClick: () => setManualOpen((v) => !v),
						children: [/* @__PURE__ */ jsx(PencilLine, { size: 14 }), manualOpen ? "Close manual entry" : "Add manual entry"]
					}), dayComplete ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("button", {
						className: "secondary-button attendance-complete-button",
						disabled: true,
						children: [
							/* @__PURE__ */ jsx(Clock3, { size: 13 }),
							"Date complete · ",
							fmtTime(lastToday.checked_out_at)
						]
					}), /* @__PURE__ */ jsx("button", {
						className: "attendance-resume",
						disabled: !enabled || busy,
						onClick: resumeAfterAccident,
						children: "Accidentally checked out? Resume"
					})] }) : /* @__PURE__ */ jsxs("button", {
						className: "primary-button",
						disabled: !enabled || busy,
						onClick: () => void punch(),
						children: [
							active ? /* @__PURE__ */ jsx(LogOut, { size: 14 }) : /* @__PURE__ */ jsx(LogIn, { size: 14 }),
							" ",
							busy ? "Saving…" : active ? "Check out" : "Check in"
						]
					})]
				})]
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(Clock3, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to record attendance" }), /* @__PURE__ */ jsx("span", { children: "Configure your project environment variables to use attendance across devices." })] })]
				}), /* @__PURE__ */ jsxs("a", {
					className: "banner-action",
					href: "/login",
					children: ["Sign in ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 12 })]
				})]
			}),
			error && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "attendance-message attendance-error",
				children: error
			}),
			message && /* @__PURE__ */ jsx("p", {
				role: "status",
				className: "attendance-message",
				children: message
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "attendance-overview",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "attendance-overview-main",
					children: [
						/* @__PURE__ */ jsxs("span", {
							className: `status-pill ${active ? "live" : ""}`,
							children: [/* @__PURE__ */ jsx("i", { className: "state-dot" }), active ? "Currently working" : dayComplete ? "Date complete" : "Not checked in"]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "attendance-overview-time",
							children: active ? fmtTime(active.checked_in_at) : dayComplete ? `Checked out at ${fmtTime(lastToday.checked_out_at)}` : "Ready for your workday"
						}),
						/* @__PURE__ */ jsx("span", {
							className: "attendance-overview-caption",
							children: active ? `Session started ${fmtDate(active.work_date)}` : dayComplete ? "Your attendance for today is complete." : "Check in when your workday begins"
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "attendance-overview-side",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "attendance-total-label",
							children: [/* @__PURE__ */ jsx(CalendarDays, { size: 13 }), " Completed workdays this month"]
						}),
						/* @__PURE__ */ jsxs("strong", { children: [
							monthStats.completedWorkdays,
							" ",
							monthStats.completedWorkdays === 1 ? "day" : "days"
						] }),
						/* @__PURE__ */ jsxs("span", { children: [
							Math.floor(monthStats.attendanceMinutes / 60),
							"h ",
							Math.floor(monthStats.attendanceMinutes % 60),
							"m attendance time · completed dates only"
						] })
					]
				})]
			}),
			manualOpen && /* @__PURE__ */ jsxs("form", {
				className: "task-form attendance-manual-form",
				onSubmit: (e) => {
					e.preventDefault();
					submitManual(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsx("h2", { children: "Enter a completed session" }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Work date", /* @__PURE__ */ jsx("input", {
							name: "work_date",
							type: "date",
							defaultValue: today,
							max: today,
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Reason or notes", /* @__PURE__ */ jsx("input", {
							name: "notes",
							maxLength: 1e3,
							placeholder: "Optional note for your personal record"
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Check-in time", /* @__PURE__ */ jsx("input", {
							name: "checked_in_time",
							type: "time",
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Check-out time", /* @__PURE__ */ jsx("input", {
							name: "checked_out_time",
							type: "time",
							required: true
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setManualOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : "Save manual entry"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "panel attendance-history",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel-header",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-title",
						children: [/* @__PURE__ */ jsx(Clock3, {
							size: 14,
							className: "panel-title-icon"
						}), " Recent sessions"]
					}), /* @__PURE__ */ jsxs("span", {
						className: "history-count",
						children: [
							rows.length,
							" ",
							rows.length === 1 ? "session" : "sessions"
						]
					})]
				}), rows.length ? /* @__PURE__ */ jsx("div", {
					className: "history-scroll",
					children: /* @__PURE__ */ jsxs("table", {
						className: "history-table",
						children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", { children: "WORK DATE" }),
							/* @__PURE__ */ jsx("th", { children: "CHECK IN" }),
							/* @__PURE__ */ jsx("th", { children: "CHECK OUT" }),
							/* @__PURE__ */ jsx("th", { children: "DURATION" }),
							/* @__PURE__ */ jsx("th", { children: "ENTRY" }),
							/* @__PURE__ */ jsx("th", { children: "STATUS" })
						] }) }), /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("td", { children: fmtDate(row.work_date) }),
							/* @__PURE__ */ jsx("td", { children: fmtTime(row.checked_in_at) }),
							/* @__PURE__ */ jsx("td", { children: fmtTime(row.checked_out_at) }),
							/* @__PURE__ */ jsx("td", { children: duration(row) }),
							/* @__PURE__ */ jsx("td", { children: row.source === "manual" ? "Manual" : "Clock" }),
							/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("span", {
								className: `history-status ${row.status === "completed" ? "done" : ""}`,
								children: row.status.replaceAll("_", " ")
							}) })
						] }, row.id)) })]
					})
				}) : /* @__PURE__ */ jsxs("div", {
					className: "attendance-history-empty",
					children: [
						/* @__PURE__ */ jsx(Clock3, { size: 20 }),
						/* @__PURE__ */ jsx("strong", { children: "No attendance records yet" }),
						/* @__PURE__ */ jsx("span", { children: "Your check-in and check-out sessions will appear here." })
					]
				})]
			})
		]
	});
}
// src/pages/attendance.astro
var attendance_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Attendance,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Attendance = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Attendance;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let rows = [];
	let monthStats = {
		completedWorkdays: 0,
		attendanceMinutes: 0
	};
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const monthStart = `${new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Colombo",
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(/* @__PURE__ */ new Date()).slice(0, 7)}-01`;
		const afterMonth = new Date((/* @__PURE__ */ new Date(`${monthStart}T00:00:00+05:30`)).getTime() + 3024e6);
		const nextMonthStart = new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Colombo",
			year: "numeric",
			month: "2-digit"
		}).format(afterMonth) + "-01";
		const [{ data }, { data: monthRows }] = await Promise.all([supabase.from("attendance_records").select("id,work_date,checked_in_at,checked_out_at,status,source,notes").eq("user_id", user.id).order("checked_in_at", { ascending: false }).limit(100), supabase.from("attendance_records").select("work_date,checked_in_at,checked_out_at,attendance_breaks(started_at,ended_at)").eq("user_id", user.id).gte("work_date", monthStart).lt("work_date", nextMonthStart)]);
		rows = data ?? [];
		const completed = (monthRows ?? []).filter((row) => Boolean(row.checked_out_at));
		monthStats = {
			completedWorkdays: new Set(completed.map((row) => row.work_date)).size,
			attendanceMinutes: completed.reduce((total, row) => {
				const raw = Math.max(0, new Date(row.checked_out_at).getTime() - new Date(row.checked_in_at).getTime()) / 6e4;
				const breaks = (row.attendance_breaks ?? []).reduce((sum, b) => sum + (b.ended_at ? Math.max(0, new Date(b.ended_at).getTime() - new Date(b.started_at).getTime()) / 6e4 : 0), 0);
				return total + Math.max(0, raw - breaks);
			}, 0)
		};
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Attendance · FTracking",
		"section": "Attendance"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "AttendancePanel", AttendancePanel, {
		"client:load": true,
		"rows": rows,
		"enabled": enabled,
		"monthStats": monthStats,
		"client:component-hydration": "load",
		"client:component-path": "@/components/AttendancePanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/attendance.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/attendance.astro";
var $$url = "/attendance";
// \0virtual:astro:page:src/pages/attendance@_@astro
var page = () => attendance_exports;
export { page };
