import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useMemo, useState } from "react";
import { Bell, Check, Clock3, ExternalLink } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/components/NotificationsPanel.tsx
function NotificationsPanel({ items: initial, enabled }) {
	const [items, setItems] = useState(initial);
	const [filter, setFilter] = useState("all");
	const [error, setError] = useState("");
	const visible = useMemo(() => items.filter((x) => filter === "all" || !x.read_at), [items, filter]);
	const unread = items.filter((x) => !x.read_at).length;
	const act = async (body) => {
		const r = await fetch("/api/notifications", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		});
		const data = await r.json();
		if (!r.ok) throw new Error(data.error ?? "Unable to update notifications.");
		return data;
	};
	const read = async (item) => {
		if (item.generated) return;
		setError("");
		try {
			await act({
				action: "read",
				id: item.id
			});
			setItems((old) => old.map((x) => x.id === item.id ? {
				...x,
				read_at: (/* @__PURE__ */ new Date()).toISOString()
			} : x));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to update notification.");
		}
	};
	const readAll = async () => {
		setError("");
		try {
			await act({ action: "read-all" });
			const now = (/* @__PURE__ */ new Date()).toISOString();
			setItems((old) => old.map((x) => x.generated ? x : {
				...x,
				read_at: x.read_at ?? now
			}));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to mark notifications read.");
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
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "YOUR WORKSPACE"]
					}),
					/* @__PURE__ */ jsx("h1", { children: "Notifications" }),
					/* @__PURE__ */ jsx("p", { children: "In-app reminders for upcoming work, time records, leave, and salary." })
				] }), /* @__PURE__ */ jsxs("button", {
					className: "secondary-button",
					disabled: !enabled || unread === 0,
					onClick: () => void readAll(),
					children: [/* @__PURE__ */ jsx(Check, { size: 13 }), "Mark stored as read"]
				})]
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(Bell, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to view notifications" }), /* @__PURE__ */ jsx("span", { children: "Configure in-app reminder types under Settings." })] })]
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
			/* @__PURE__ */ jsxs("div", {
				className: "panel notifications-panel",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel-header",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-title",
						children: [
							/* @__PURE__ */ jsx(Bell, {
								size: 14,
								className: "panel-title-icon"
							}),
							"Inbox ",
							/* @__PURE__ */ jsxs("span", {
								className: "notification-count",
								children: [unread, " unread"]
							})
						]
					}), /* @__PURE__ */ jsxs("div", {
						className: "schedule-view-actions",
						children: [/* @__PURE__ */ jsx("button", {
							className: filter === "all" ? "selected" : "",
							onClick: () => setFilter("all"),
							children: "All"
						}), /* @__PURE__ */ jsx("button", {
							className: filter === "unread" ? "selected" : "",
							onClick: () => setFilter("unread"),
							children: "Unread"
						})]
					})]
				}), visible.length ? /* @__PURE__ */ jsx("div", {
					className: "notification-list",
					children: visible.map((item) => /* @__PURE__ */ jsxs("article", {
						className: `notification-item ${item.read_at ? "read" : ""}`,
						children: [
							/* @__PURE__ */ jsx("span", {
								className: `notification-kind ${item.kind}`,
								children: /* @__PURE__ */ jsx(Bell, { size: 13 })
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "notification-copy",
								children: [
									/* @__PURE__ */ jsx("strong", { children: item.title }),
									item.body && /* @__PURE__ */ jsx("p", { children: item.body }),
									/* @__PURE__ */ jsxs("span", { children: [
										/* @__PURE__ */ jsx(Clock3, { size: 10 }),
										new Date(item.created_at).toLocaleString("en-LK", { timeZone: "Asia/Colombo" }),
										item.generated ? " · Current reminder" : ""
									] })
								]
							}),
							item.href && /* @__PURE__ */ jsx("a", {
								className: "notification-open",
								href: item.href,
								"aria-label": "Open related page",
								children: /* @__PURE__ */ jsx(ExternalLink, { size: 13 })
							}),
							!item.read_at && !item.generated && /* @__PURE__ */ jsx("button", {
								className: "notification-mark",
								onClick: () => void read(item),
								"aria-label": "Mark as read",
								children: /* @__PURE__ */ jsx(Check, { size: 13 })
							})
						]
					}, item.id))
				}) : /* @__PURE__ */ jsxs("div", {
					className: "schedule-empty",
					children: [
						/* @__PURE__ */ jsx(Bell, { size: 19 }),
						/* @__PURE__ */ jsx("strong", { children: filter === "unread" ? "You are all caught up" : "No notifications" }),
						/* @__PURE__ */ jsx("span", { children: "Relevant reminders will appear here when records need attention." })
					]
				})]
			})
		]
	});
}
// src/pages/notifications.astro
var notifications_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Notifications,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Notifications = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Notifications;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let items = [];
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const now = /* @__PURE__ */ new Date();
		const localDay = new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Colombo",
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(now);
		const [y, m, d] = localDay.split("-").map(Number);
		const from = `${localDay}T00:00:00+05:30`;
		const to = new Date(Date.UTC(y, m - 1, d + 8)).toISOString();
		const [saved, tasks, schedules, attendance, records, prefs] = await Promise.all([
			supabase.from("notifications").select("id,kind,title,body,read_at,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100),
			supabase.from("tasks").select("id,title,due_date,status").eq("user_id", user.id).not("status", "in", "(\"completed\",\"cancelled\")").lte("due_date", localDay).order("due_date").limit(25),
			supabase.from("work_schedules").select("id,title,starts_at,status").eq("user_id", user.id).gte("starts_at", from).lt("starts_at", to).not("status", "in", "(\"cancelled\",\"completed\")").order("starts_at").limit(25),
			supabase.from("attendance_records").select("id,checked_in_at").eq("user_id", user.id).is("checked_out_at", null).limit(1).maybeSingle(),
			supabase.from("salary_records").select("id,period_start,net_amount,salary_payments(amount,status)").eq("user_id", user.id).limit(25),
			supabase.from("user_settings").select("preferences").eq("user_id", user.id).maybeSingle()
		]);
		const notificationPrefs = prefs.data?.preferences?.notifications ?? {};
		const generated = [];
		if (notificationPrefs.task_deadlines !== false) (tasks.data ?? []).forEach((t) => generated.push({
			id: `task-${t.id}`,
			kind: "task_deadline",
			title: t.due_date < localDay ? "Overdue task" : "Task due today",
			body: t.title,
			read_at: null,
			created_at: now.toISOString(),
			href: "/tasks",
			generated: true
		}));
		if (notificationPrefs.schedule_reminders !== false) (schedules.data ?? []).forEach((s) => generated.push({
			id: `schedule-${s.id}`,
			kind: "schedule_reminder",
			title: "Upcoming work schedule",
			body: `${s.title} · ${new Date(s.starts_at).toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}`,
			read_at: null,
			created_at: s.starts_at,
			href: "/schedule",
			generated: true
		}));
		if (attendance.data && notificationPrefs.attendance_reminders !== false) generated.push({
			id: `attendance-${attendance.data.id}`,
			kind: "attendance_reminder",
			title: "Attendance session is still open",
			body: "Check out when your work session is complete.",
			read_at: null,
			created_at: attendance.data.checked_in_at,
			href: "/attendance",
			generated: true
		});
		if (notificationPrefs.salary_reminders !== false) {
			const outstanding = (records.data ?? []).reduce((sum, r) => sum + Math.max(0, Number(r.net_amount) - (r.salary_payments ?? []).filter((p) => p.status === "confirmed").reduce((s, p) => s + Number(p.amount), 0)), 0);
			if (outstanding > 0) generated.push({
				id: "salary-outstanding",
				kind: "salary_reminder",
				title: "Salary payment outstanding",
				body: `${outstanding.toFixed(2)} remains outstanding across recorded pay periods.`,
				read_at: null,
				created_at: now.toISOString(),
				href: "/salary",
				generated: true
			});
		}
		const preferenceForKind = {
			leave_update: "leave_updates",
			salary_payment: "salary_reminders",
			calendar_error: "calendar_errors"
		};
		const savedItems = (saved.data ?? []).filter((item) => {
			const preference = preferenceForKind[item.kind];
			return !preference || notificationPrefs[preference] !== false;
		}).map((x) => ({
			...x,
			generated: false
		}));
		items = [...generated, ...savedItems].sort((a, b) => b.created_at.localeCompare(a.created_at));
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Notifications · FTracking",
		"section": "Notifications"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "NotificationsPanel", NotificationsPanel, {
		"client:load": true,
		"items": items,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/NotificationsPanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/notifications.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/notifications.astro";
var $$url = "/notifications";
// \0virtual:astro:page:src/pages/notifications@_@astro
var page = () => notifications_exports;
export { page };
