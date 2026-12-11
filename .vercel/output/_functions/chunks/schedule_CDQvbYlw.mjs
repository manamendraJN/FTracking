import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Plus, X } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/components/SchedulePanel.tsx
var fmtDay = (v) => new Intl.DateTimeFormat("en-LK", {
	timeZone: "Asia/Colombo",
	weekday: "long",
	day: "numeric",
	month: "long"
}).format(new Date(v));
var fmtTime = (v) => new Intl.DateTimeFormat("en-LK", {
	timeZone: "Asia/Colombo",
	hour: "2-digit",
	minute: "2-digit",
	hour12: true
}).format(new Date(v));
var dateKey = (value) => {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Colombo",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(value);
	const pick = (type) => parts.find((p) => p.type === type)?.value ?? "00";
	return `${pick("year")}-${pick("month")}-${pick("day")}`;
};
var shiftDay = (key, days) => {
	const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
	return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};
var mondayFor = (key) => {
	const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
	return shiftDay(key, -((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7));
};
var inputIso = (value) => (/* @__PURE__ */ new Date(`${value}:00+05:30`)).toISOString();
function SchedulePanel({ events: initial, categories, enabled }) {
	const [events, setEvents] = useState(initial);
	const [formOpen, setFormOpen] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [view, setView] = useState("agenda");
	const [weekStart, setWeekStart] = useState(() => mondayFor(dateKey(/* @__PURE__ */ new Date())));
	const save = async (form) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		try {
			const r = await fetch("/api/schedules", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					title: f.get("title"),
					description: f.get("description"),
					starts_at: inputIso(String(f.get("starts_at"))),
					ends_at: inputIso(String(f.get("ends_at"))),
					category_id: f.get("category_id")
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error);
			setEvents((old) => [...old, result.schedule].sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
			setFormOpen(false);
			form.reset();
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to save schedule.");
		} finally {
			setBusy(false);
		}
	};
	const cancel = async (item) => {
		setError("");
		try {
			const r = await fetch("/api/schedules", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "cancel",
					id: item.id
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error);
			setEvents((old) => old.map((e) => e.id === item.id ? {
				...e,
				status: "cancelled"
			} : e));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to cancel schedule.");
		}
	};
	const sorted = [...events].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
	const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => shiftDay(weekStart, i)), [weekStart]);
	const weekLabel = `${fmtDay(`${weekStart}T12:00:00+05:30`)} – ${fmtDay(`${weekDays[6]}T12:00:00+05:30`)}`;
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
					/* @__PURE__ */ jsx("h1", { children: "Work schedule" }),
					/* @__PURE__ */ jsx("p", { children: "Plan your workday and keep your time commitments in one place." })
				] }), /* @__PURE__ */ jsxs("button", {
					className: "primary-button",
					disabled: !enabled,
					onClick: () => setFormOpen((v) => !v),
					children: [/* @__PURE__ */ jsx(Plus, { size: 14 }), formOpen ? "Close" : "Add schedule"]
				})]
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(CalendarDays, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to create schedules" }), /* @__PURE__ */ jsx("span", { children: "Schedules are saved to your personal workspace and shared across devices." })] })]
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
			formOpen && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					save(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsxs("label", { children: ["Schedule title", /* @__PURE__ */ jsx("input", {
						name: "title",
						required: true,
						maxLength: 180,
						placeholder: "Focus time, meeting, or planned work"
					})] }),
					/* @__PURE__ */ jsxs("label", { children: ["Description", /* @__PURE__ */ jsx("input", {
						name: "description",
						placeholder: "Details (optional)"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Starts in Sri Lanka time", /* @__PURE__ */ jsx("input", {
							name: "starts_at",
							type: "datetime-local",
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Ends in Sri Lanka time", /* @__PURE__ */ jsx("input", {
							name: "ends_at",
							type: "datetime-local",
							required: true
						})] })]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Work category", /* @__PURE__ */ jsxs("select", {
						name: "category_id",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "No category"
						}), categories.map((c) => /* @__PURE__ */ jsx("option", {
							value: c.id,
							children: c.name
						}, c.id))]
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setFormOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							type: "submit",
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : "Save schedule"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "panel",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-title",
							children: [/* @__PURE__ */ jsx(CalendarDays, {
								size: 14,
								className: "panel-title-icon"
							}), " Planned activities"]
						}), /* @__PURE__ */ jsxs("div", {
							className: "schedule-view-actions",
							children: [/* @__PURE__ */ jsx("button", {
								className: view === "agenda" ? "selected" : "",
								onClick: () => setView("agenda"),
								children: "Agenda"
							}), /* @__PURE__ */ jsx("button", {
								className: view === "week" ? "selected" : "",
								onClick: () => setView("week"),
								children: "Week"
							})]
						})]
					}),
					view === "week" && /* @__PURE__ */ jsxs("div", {
						className: "week-controls",
						children: [
							/* @__PURE__ */ jsx("button", {
								"aria-label": "Previous week",
								onClick: () => setWeekStart(shiftDay(weekStart, -7)),
								children: /* @__PURE__ */ jsx(ChevronLeft, { size: 14 })
							}),
							/* @__PURE__ */ jsx("strong", { children: weekLabel }),
							/* @__PURE__ */ jsx("button", {
								"aria-label": "Next week",
								onClick: () => setWeekStart(shiftDay(weekStart, 7)),
								children: /* @__PURE__ */ jsx(ChevronRight, { size: 14 })
							}),
							/* @__PURE__ */ jsx("button", {
								className: "week-today",
								onClick: () => setWeekStart(mondayFor(dateKey(/* @__PURE__ */ new Date()))),
								children: "Today"
							})
						]
					}),
					view === "agenda" ? sorted.length ? /* @__PURE__ */ jsx("div", {
						className: "schedule-list",
						children: sorted.map((item) => {
							const category = categories.find((c) => c.id === item.category_id);
							return /* @__PURE__ */ jsxs("div", {
								className: `schedule-record ${item.status === "cancelled" ? "cancelled" : ""}`,
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "schedule-record-date",
										children: [/* @__PURE__ */ jsx("span", { children: fmtDay(item.starts_at) }), /* @__PURE__ */ jsxs("strong", { children: [
											fmtTime(item.starts_at),
											" – ",
											fmtTime(item.ends_at)
										] })]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "schedule-record-main",
										children: [/* @__PURE__ */ jsx("strong", { children: item.title }), item.description && /* @__PURE__ */ jsx("span", { children: item.description })]
									}),
									/* @__PURE__ */ jsx("span", {
										className: "schedule-tag",
										children: category?.name ?? "Uncategorized"
									}),
									/* @__PURE__ */ jsx("span", {
										className: `task-status ${item.status === "in_progress" ? "progress" : ""}`,
										children: item.status
									}),
									item.status !== "cancelled" && /* @__PURE__ */ jsx("button", {
										className: "schedule-cancel",
										"aria-label": `Cancel ${item.title}`,
										onClick: () => void cancel(item),
										children: /* @__PURE__ */ jsx(X, { size: 13 })
									})
								]
							}, item.id);
						})
					}) : /* @__PURE__ */ jsxs("div", {
						className: "schedule-empty",
						children: [
							/* @__PURE__ */ jsx(Clock3, { size: 19 }),
							/* @__PURE__ */ jsx("strong", { children: "No scheduled activities yet" }),
							/* @__PURE__ */ jsx("span", { children: "Add a schedule to plan your workday." })
						]
					}) : /* @__PURE__ */ jsx("div", {
						className: "week-grid",
						children: weekDays.map((day, i) => {
							const dayEvents = sorted.filter((item) => dateKey(new Date(item.starts_at)) === day);
							const date = /* @__PURE__ */ new Date(`${day}T12:00:00+05:30`);
							return /* @__PURE__ */ jsxs("section", {
								className: `week-day ${day === dateKey(/* @__PURE__ */ new Date()) ? "today" : ""}`,
								children: [/* @__PURE__ */ jsxs("div", {
									className: "week-day-label",
									children: [/* @__PURE__ */ jsx("span", { children: new Intl.DateTimeFormat("en-LK", {
										timeZone: "Asia/Colombo",
										weekday: "short"
									}).format(date) }), /* @__PURE__ */ jsx("strong", { children: day.slice(-2) })]
								}), dayEvents.length ? dayEvents.map((item) => /* @__PURE__ */ jsxs("div", {
									className: `week-event ${item.status === "cancelled" ? "cancelled" : ""}`,
									children: [/* @__PURE__ */ jsx("strong", { children: item.title }), /* @__PURE__ */ jsx("span", { children: fmtTime(item.starts_at) })]
								}, item.id)) : /* @__PURE__ */ jsx("span", {
									className: "week-empty",
									children: "—"
								})]
							}, day);
						})
					})
				]
			})
		]
	});
}
// src/pages/schedule.astro
var schedule_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Schedule,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Schedule = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Schedule;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let events = [];
	let categories = [];
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const [eventRows, categoryRows] = await Promise.all([supabase.from("work_schedules").select("id,title,description,starts_at,ends_at,status,category_id").eq("user_id", user.id).order("starts_at", { ascending: true }).limit(100), supabase.from("work_categories").select("id,name,color").eq("user_id", user.id).eq("is_active", true).order("name")]);
		events = eventRows.data ?? [];
		categories = categoryRows.data ?? [];
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Work schedule · FTracking",
		"section": "Work schedule"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "SchedulePanel", SchedulePanel, {
		"client:load": true,
		"events": events,
		"categories": categories,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/SchedulePanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/schedule.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/schedule.astro";
var $$url = "/schedule";
// \0virtual:astro:page:src/pages/schedule@_@astro
var page = () => schedule_exports;
export { page };
