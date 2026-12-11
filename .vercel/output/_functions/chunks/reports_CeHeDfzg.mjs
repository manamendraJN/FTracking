import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useEffect, useRef, useState } from "react";
import { Download, FileSpreadsheet, FileText, RotateCcw } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { n as trackedMinutes } from "./work-time_BWxJbCO4.mjs";
// src/lib/auto-backup-client.ts
var enabledKey = (userId) => `ftracking:auto-backup:enabled:${userId}`;
var lastBackupKey = (userId) => `ftracking:auto-backup:last:${userId}`;
var lastRestoreKey = (userId) => `ftracking:restore:last:${userId}`;
var colomboDate = () => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Colombo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(/* @__PURE__ */ new Date());
var automaticBackupEnabled = (userId) => typeof localStorage !== "undefined" && localStorage.getItem(enabledKey(userId)) === "true";
var getLastBackupDate = (userId) => localStorage.getItem(lastBackupKey(userId));
var getLastRestoreDate = (userId) => localStorage.getItem(lastRestoreKey(userId));
var markBackupComplete = (userId, date = colomboDate()) => localStorage.setItem(lastBackupKey(userId), date);
var markRestoreComplete = (userId, date = colomboDate()) => localStorage.setItem(lastRestoreKey(userId), date);
var setAutomaticBackup = (userId, enabled) => {
	localStorage.setItem(enabledKey(userId), enabled ? "true" : "false");
	window.dispatchEvent(new CustomEvent("ftracking:auto-backup-setting-changed", { detail: { userId } }));
};
// src/components/ReportsPanel.tsx
var money = (v, c) => {
	try {
		return new Intl.NumberFormat("en-LK", {
			style: "currency",
			currency: c,
			maximumFractionDigits: 0
		}).format(v);
	} catch {
		return `${c} ${Math.round(v)}`;
	}
};
var hours = (m) => `${Math.floor(m / 60)}h ${Math.floor(m % 60)}m`;
var exports = [
	["attendance", "Attendance CSV"],
	["time", "Task time CSV"],
	["leave", "Leave CSV"],
	["salary", "Salary CSV"],
	["payments", "Salary payments CSV"],
	["transactions", "Transactions CSV"],
	["tasks", "Tasks CSV"],
	["schedules", "Schedules CSV"],
	["projects", "Projects CSV"]
];
function ReportsPanel({ summary, year, ready, userId }) {
	const [autoBackup, setAutoBackup] = useState(false);
	const [restoring, setRestoring] = useState(false);
	const [backingUp, setBackingUp] = useState(false);
	const [lastBackup, setLastBackup] = useState(null);
	const [lastRestore, setLastRestore] = useState(null);
	const [message, setMessage] = useState("");
	const fileRef = useRef(null);
	useEffect(() => {
		if (userId) {
			setAutoBackup(automaticBackupEnabled(userId));
			setLastBackup(getLastBackupDate(userId));
			setLastRestore(getLastRestoreDate(userId));
		}
		const onResult = (event) => {
			const detail = event.detail;
			if (detail.ok) {
				setLastBackup(detail.date);
				setMessage(`Automatic backup downloaded for ${detail.date}.`);
			} else setMessage(detail.message);
		};
		window.addEventListener("ftracking:auto-backup-result", onResult);
		return () => window.removeEventListener("ftracking:auto-backup-result", onResult);
	}, [userId]);
	const downloadBackup = async () => {
		setBackingUp(true);
		setMessage("");
		try {
			const response = await fetch("/api/export?type=all", {
				credentials: "same-origin",
				cache: "no-store"
			});
			if (!response.ok) {
				const result = await response.json().catch(() => ({}));
				throw new Error(result.error ?? "Backup download failed.");
			}
			const url = URL.createObjectURL(await response.blob());
			const link = document.createElement("a");
			link.href = url;
			link.download = "ftracking-backup.json";
			link.click();
			URL.revokeObjectURL(url);
			markBackupComplete(userId);
			setLastBackup(getLastBackupDate(userId));
			setMessage("Backup downloaded.");
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Backup download failed.");
		} finally {
			setBackingUp(false);
		}
	};
	const restore = async () => {
		const file = fileRef.current?.files?.[0];
		if (!file) return setMessage("Choose an FTracking backup JSON file first.");
		if (file.size > 26214400) return setMessage("Backup files must be 25 MB or smaller.");
		if (!window.confirm("Restore and merge this backup into the signed-in account? Rows with matching IDs will be updated; other existing rows will be kept.")) return;
		setRestoring(true);
		setMessage("");
		try {
			const response = await fetch("/api/backup/restore", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "same-origin",
				body: await file.text()
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error ?? "Restore failed.");
			markRestoreComplete(userId);
			setLastRestore(getLastRestoreDate(userId));
			setMessage(`${result.message} Reloading…`);
			window.setTimeout(() => window.location.reload(), 1200);
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Restore failed.");
		} finally {
			setRestoring(false);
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
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "REPORTING"]
					}),
					/* @__PURE__ */ jsx("h1", { children: "Reports & exports" }),
					/* @__PURE__ */ jsxs("p", { children: [
						"Year-to-date summary for ",
						year,
						" and private downloads of your records."
					] })
				] }), /* @__PURE__ */ jsxs("button", {
					className: "primary-button",
					type: "button",
					disabled: !ready || backingUp,
					onClick: () => void downloadBackup(),
					children: [/* @__PURE__ */ jsx(FileText, { size: 13 }), backingUp ? "Preparing…" : "Download backup"]
				})]
			}),
			!ready && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(FileSpreadsheet, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to create reports" }), /* @__PURE__ */ jsx("span", { children: "Report totals use your saved records, not sample data." })] })]
				}), /* @__PURE__ */ jsx("a", {
					className: "banner-action",
					href: "/login",
					children: "Sign in →"
				})]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "report-summary-grid",
				children: [
					/* @__PURE__ */ jsx(ReportMetric, {
						label: "Attendance days",
						value: String(summary.days),
						detail: "Days with at least one record"
					}),
					/* @__PURE__ */ jsx(ReportMetric, {
						label: "Attendance time",
						value: hours(summary.attendanceMinutes),
						detail: "Completed sessions less recorded breaks"
					}),
					/* @__PURE__ */ jsx(ReportMetric, {
						label: "Task time",
						value: hours(summary.taskMinutes),
						detail: "Separate from attendance"
					}),
					/* @__PURE__ */ jsx(ReportMetric, {
						label: "Salary calculated",
						value: money(summary.netSalary, summary.currency),
						detail: `${money(summary.received, summary.currency)} confirmed received`
					}),
					/* @__PURE__ */ jsx(ReportMetric, {
						label: "Expenses",
						value: money(summary.expenses, summary.currency),
						detail: "Confirmed financial transactions"
					}),
					/* @__PURE__ */ jsx(ReportMetric, {
						label: "Approved leave",
						value: `${summary.leaveDays} days`,
						detail: "Approved applications only"
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "panel export-panel",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-title",
							children: [/* @__PURE__ */ jsx(RotateCcw, {
								size: 14,
								className: "panel-title-icon"
							}), "Backup and restore"]
						}), /* @__PURE__ */ jsx("span", {
							className: "history-count",
							children: "Free · stored on your device"
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "backup-controls",
						children: [/* @__PURE__ */ jsxs("label", {
							className: "backup-toggle",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: autoBackup,
								disabled: !ready || !userId,
								onChange: (event) => {
									const enabled = event.target.checked;
									setAutoBackup(enabled);
									setAutomaticBackup(userId, enabled);
									setMessage(enabled ? "Automatic daily backup enabled on this browser." : "Automatic backup disabled.");
								}
							}), /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("strong", { children: "Automatic daily backup" }), /* @__PURE__ */ jsx("small", { children: "Downloads one JSON backup per day when you open FTracking in this browser." })] })]
						}), /* @__PURE__ */ jsxs("div", {
							className: "restore-controls",
							children: [/* @__PURE__ */ jsx("input", {
								ref: fileRef,
								type: "file",
								accept: ".json,application/json",
								"aria-label": "Choose backup JSON file"
							}), /* @__PURE__ */ jsx("button", {
								className: "secondary-button",
								type: "button",
								disabled: !ready || restoring,
								onClick: () => void restore(),
								children: restoring ? "Restoring…" : "Restore backup"
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "backup-history",
						children: [/* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("strong", { children: "Last backup" }), lastBackup ? (/* @__PURE__ */ new Date(`${lastBackup}T00:00:00+05:30`)).toLocaleDateString("en-LK", {
							timeZone: "Asia/Colombo",
							year: "numeric",
							month: "short",
							day: "numeric"
						}) : "No backup recorded in this browser"] }), /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("strong", { children: "Last restore" }), lastRestore ? (/* @__PURE__ */ new Date(`${lastRestore}T00:00:00+05:30`)).toLocaleDateString("en-LK", {
							timeZone: "Asia/Colombo",
							year: "numeric",
							month: "short",
							day: "numeric"
						}) : "No restore recorded in this browser"] })]
					}),
					message && /* @__PURE__ */ jsx("p", {
						className: "export-note",
						role: "status",
						children: message
					}),
					/* @__PURE__ */ jsx("p", {
						className: "export-note",
						children: "Backup and restore dates are stored in this browser. Automatic backups run only when this browser opens the app; they do not use cloud storage."
					})
				]
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "panel export-panel",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "panel-header",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-title",
							children: [/* @__PURE__ */ jsx(Download, {
								size: 14,
								className: "panel-title-icon"
							}), "Download reports"]
						}), /* @__PURE__ */ jsx("span", {
							className: "history-count",
							children: "CSV files · up to 10,000 rows per export"
						})]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "export-grid",
						children: exports.map(([type, label]) => /* @__PURE__ */ jsxs("a", {
							className: "export-link",
							href: `/api/export?type=${type}`,
							children: [
								/* @__PURE__ */ jsx(FileSpreadsheet, { size: 14 }),
								/* @__PURE__ */ jsx("span", { children: label }),
								/* @__PURE__ */ jsx(Download, { size: 12 })
							]
						}, type))
					}),
					/* @__PURE__ */ jsx("p", {
						className: "export-note",
						children: "JSON backup includes your FTracking records. It does not include your sign-in credentials or Google Calendar connection tokens."
					})
				]
			})
		]
	});
}
function ReportMetric({ label, value, detail }) {
	return /* @__PURE__ */ jsxs("article", {
		className: "panel report-metric",
		children: [
			/* @__PURE__ */ jsx("span", { children: label }),
			/* @__PURE__ */ jsx("strong", { children: value }),
			/* @__PURE__ */ jsx("small", { children: detail })
		]
	});
}
// src/pages/reports.astro
var reports_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Reports,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Reports = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Reports;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let summary = {
		days: 0,
		attendanceMinutes: 0,
		taskMinutes: 0,
		netSalary: 0,
		received: 0,
		expenses: 0,
		leaveDays: 0,
		currency: "LKR"
	};
	let ready = false;
	let userId = "";
	let year = (/* @__PURE__ */ new Date()).getFullYear();
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		ready = true;
		userId = user.id;
		const start = `${year}-01-01`, end = `${year + 1}-01-01`;
		const [a, t, s, transactions, leave, profile] = await Promise.all([
			supabase.from("attendance_records").select("work_date,checked_in_at,checked_out_at,attendance_breaks(started_at,ended_at)").eq("user_id", user.id).gte("work_date", start).lt("work_date", end),
			supabase.from("task_time_entries").select("duration_minutes,started_at,ended_at").eq("user_id", user.id).gte("entry_date", start).lt("entry_date", end),
			supabase.from("salary_records").select("net_amount,salary_payments(amount,status)").eq("user_id", user.id).gte("period_start", start).lt("period_start", end),
			supabase.from("financial_transactions").select("amount,transaction_type").eq("user_id", user.id).eq("status", "confirmed").gte("occurred_at", `${start}T00:00:00+05:30`).lt("occurred_at", `${end}T00:00:00+05:30`),
			supabase.from("leave_applications").select("requested_days,status").eq("user_id", user.id).gte("start_date", start).lt("start_date", end),
			supabase.from("profiles").select("currency").eq("id", user.id).maybeSingle()
		]);
		const attendanceMinutes = (a.data ?? []).reduce((sum, r) => {
			if (!r.checked_out_at) return sum;
			const raw = (new Date(r.checked_out_at).getTime() - new Date(r.checked_in_at).getTime()) / 6e4;
			const breaks = (r.attendance_breaks ?? []).reduce((s, b) => s + (b.ended_at ? (new Date(b.ended_at).getTime() - new Date(b.started_at).getTime()) / 6e4 : 0), 0);
			return sum + Math.max(0, raw - breaks);
		}, 0);
		const netSalary = (s.data ?? []).reduce((sum, r) => sum + Number(r.net_amount), 0);
		const received = (s.data ?? []).reduce((sum, r) => sum + (r.salary_payments ?? []).filter((x) => x.status === "confirmed").reduce((n, x) => n + Number(x.amount), 0), 0);
		summary = {
			days: new Set((a.data ?? []).map((x) => x.work_date)).size,
			attendanceMinutes,
			taskMinutes: trackedMinutes(t.data ?? []),
			netSalary,
			received,
			expenses: (transactions.data ?? []).filter((x) => x.transaction_type === "expense").reduce((s, x) => s + Number(x.amount), 0),
			leaveDays: (leave.data ?? []).filter((x) => x.status === "approved").reduce((s, x) => s + Number(x.requested_days), 0),
			currency: profile.data?.currency ?? "LKR"
		};
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Reports · FTracking",
		"section": "Reports"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "ReportsPanel", ReportsPanel, {
		"client:load": true,
		"summary": summary,
		"year": year,
		"ready": ready,
		"userId": userId,
		"client:component-hydration": "load",
		"client:component-path": "@/components/ReportsPanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/reports.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/reports.astro";
var $$url = "/reports";
// \0virtual:astro:page:src/pages/reports@_@astro
var page = () => reports_exports;
export { page };
