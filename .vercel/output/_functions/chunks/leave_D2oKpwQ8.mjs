import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useMemo, useState } from "react";
import { CalendarDays, Pencil, Plus, ShieldCheck } from "lucide-react";
import { n as leaveBalance } from "./leave_B1rdfABo.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/components/LeavePanel.tsx
var statusNames = {
	pending: "Pending",
	approved: "Approved",
	rejected: "Rejected",
	cancelled: "Cancelled",
	draft: "Draft"
};
var today = () => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Colombo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(/* @__PURE__ */ new Date());
function LeavePanel({ types: initial, applications: initialApps, enabled }) {
	const [types, setTypes] = useState(initial);
	const [apps, setApps] = useState(initialApps);
	const [typeForm, setTypeForm] = useState(false);
	const [editingType, setEditingType] = useState(null);
	const [applyForm, setApplyForm] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const leaveApps = useMemo(() => apps, [apps]);
	const call = async (body) => {
		const r = await fetch("/api/leave", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		});
		const data = await r.json();
		if (!r.ok) throw new Error(data.error ?? "Leave request failed.");
		return data;
	};
	const seed = async () => {
		setBusy(true);
		setError("");
		setNotice("");
		try {
			const data = await call({ action: "seed-defaults" });
			setTypes(data.leaveTypes);
			setNotice("Default leave types added. Edit their rules to match how you count your personal leave.");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not add default leave types.");
		} finally {
			setBusy(false);
		}
	};
	const openTypeForm = (type = null) => {
		setEditingType(type);
		setTypeForm(true);
		setError("");
	};
	const closeTypeForm = () => {
		setTypeForm(false);
		setEditingType(null);
	};
	const saveType = async (form) => {
		setBusy(true);
		setError("");
		setNotice("");
		const f = new FormData(form);
		try {
			const holidays = String(f.get("public_holidays") ?? "").split(",").map((x) => x.trim()).filter(Boolean);
			const data = await call({
				action: editingType ? "update-type" : "create-type",
				...editingType ? { id: editingType.id } : {},
				name: f.get("name"),
				description: f.get("description"),
				is_paid: f.get("is_paid") === "" ? null : f.get("is_paid") === "true",
				annual_entitlement: f.get("annual_entitlement"),
				accrual_method: f.get("accrual_method"),
				count_weekends: f.get("count_weekends") === "true",
				count_public_holidays: f.get("count_public_holidays") === "true",
				public_holidays: holidays,
				half_day_allowed: f.get("half_day_allowed") === "on"
			});
			setTypes((old) => (editingType ? old.map((type) => type.id === data.leaveType.id ? data.leaveType : type) : [...old, data.leaveType]).sort((a, b) => a.name.localeCompare(b.name)));
			closeTypeForm();
			setNotice("Leave type settings saved.");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not save leave type.");
		} finally {
			setBusy(false);
		}
	};
	const apply = async (form) => {
		setBusy(true);
		setError("");
		setNotice("");
		const f = new FormData(form);
		try {
			const data = await call({
				action: "apply",
				leave_type_id: f.get("leave_type_id"),
				start_date: f.get("start_date"),
				end_date: f.get("end_date"),
				day_fraction: f.get("day_fraction") === "0.5" ? .5 : 1,
				reason: f.get("reason")
			});
			setApps((old) => [data.application, ...old]);
			form.reset();
			setApplyForm(false);
			setNotice(data.message ?? "Time away recorded.");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not record leave.");
		} finally {
			setBusy(false);
		}
	};
	const updateStatus = async (app, status) => {
		setError("");
		setNotice("");
		try {
			await call({
				action: "status",
				id: app.id,
				status
			});
			setApps((old) => old.map((item) => item.id === app.id ? {
				...item,
				status,
				decided_at: ["approved", "rejected"].includes(status) ? (/* @__PURE__ */ new Date()).toISOString() : null
			} : item));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not update leave record.");
		}
	};
	const appTypes = types.filter((type) => type.is_active);
	return /* @__PURE__ */ jsxs("div", {
		className: "page-content",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "page-heading",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "eyebrow",
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "PERSONAL MANAGEMENT"]
					}),
					/* @__PURE__ */ jsx("h1", { children: "Leave management" }),
					/* @__PURE__ */ jsx("p", { children: "Set up your own leave types and record the days you plan to be away." })
				] }), /* @__PURE__ */ jsxs("div", {
					className: "heading-actions",
					children: [/* @__PURE__ */ jsxs("button", {
						className: "secondary-button",
						disabled: !enabled || busy,
						onClick: () => openTypeForm(),
						children: [/* @__PURE__ */ jsx(Plus, { size: 13 }), "Leave type"]
					}), /* @__PURE__ */ jsxs("button", {
						className: "primary-button",
						disabled: !enabled || !appTypes.length || busy,
						onClick: () => setApplyForm((value) => !value),
						children: [/* @__PURE__ */ jsx(CalendarDays, { size: 13 }), "Apply for leave"]
					})]
				})]
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(ShieldCheck, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to manage leave" }), /* @__PURE__ */ jsx("span", { children: "Your leave types and personal time-away records stay private to your account." })] })]
				}), /* @__PURE__ */ jsx("a", {
					className: "banner-action",
					href: "/login",
					children: "Sign in"
				})]
			}),
			error && /* @__PURE__ */ jsx("div", {
				className: "task-error",
				role: "alert",
				children: error
			}),
			notice && /* @__PURE__ */ jsx("p", {
				className: "leave-notice",
				role: "status",
				children: notice
			}),
			types.length === 0 && enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(CalendarDays, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Set up your leave types" }), /* @__PURE__ */ jsx("span", { children: "Add common leave labels, then customize each one to match your personal rules." })] })]
				}), /* @__PURE__ */ jsx("button", {
					className: "banner-action",
					disabled: busy,
					onClick: () => void seed(),
					children: busy ? "Working…" : "Add default types"
				})]
			}),
			typeForm && /* @__PURE__ */ jsxs("form", {
				className: "task-form leave-type-form",
				onSubmit: (e) => {
					e.preventDefault();
					saveType(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsx("h2", { children: editingType ? `Edit ${editingType.name}` : "Create a leave type" }),
					/* @__PURE__ */ jsxs("label", { children: ["Name", /* @__PURE__ */ jsx("input", {
						name: "name",
						required: true,
						maxLength: 100,
						defaultValue: editingType?.name ?? "",
						placeholder: "Annual leave, medical leave"
					})] }),
					/* @__PURE__ */ jsxs("label", { children: ["Description", /* @__PURE__ */ jsx("input", {
						name: "description",
						defaultValue: editingType?.description ?? "",
						placeholder: "Optional personal notes"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Paid status", /* @__PURE__ */ jsxs("select", {
							name: "is_paid",
							defaultValue: editingType?.is_paid === true ? "true" : editingType?.is_paid === false ? "false" : "",
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "",
									children: "Not configured"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "true",
									children: "Paid"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "false",
									children: "Unpaid"
								})
							]
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Annual entitlement (days)", /* @__PURE__ */ jsx("input", {
							name: "annual_entitlement",
							type: "number",
							min: "0",
							max: "366",
							step: "0.5",
							defaultValue: editingType?.annual_entitlement ?? "",
							placeholder: "Not configured"
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Accrual", /* @__PURE__ */ jsxs("select", {
							name: "accrual_method",
							defaultValue: editingType?.accrual_method ?? "none",
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "none",
									children: "Not configured / manual"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "annual",
									children: "Granted annually"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "monthly",
									children: "Accrues monthly"
								})
							]
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Count weekends", /* @__PURE__ */ jsxs("select", {
							name: "count_weekends",
							defaultValue: editingType?.settings?.count_weekends === true ? "true" : "false",
							children: [/* @__PURE__ */ jsx("option", {
								value: "false",
								children: "No, weekdays only (default)"
							}), /* @__PURE__ */ jsx("option", {
								value: "true",
								children: "Yes, include weekends"
							})]
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Count public holidays", /* @__PURE__ */ jsxs("select", {
							name: "count_public_holidays",
							defaultValue: editingType?.settings?.count_public_holidays === true ? "true" : "false",
							children: [/* @__PURE__ */ jsx("option", {
								value: "false",
								children: "No (default)"
							}), /* @__PURE__ */ jsx("option", {
								value: "true",
								children: "Yes"
							})]
						})] }), /* @__PURE__ */ jsxs("label", {
							className: "check-field",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								name: "half_day_allowed",
								defaultChecked: editingType?.settings?.half_day_allowed === true
							}), " Allow half-day entries"]
						})]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Public holidays (comma-separated YYYY-MM-DD)", /* @__PURE__ */ jsx("input", {
						name: "public_holidays",
						defaultValue: Array.isArray(editingType?.settings?.public_holidays) ? editingType.settings.public_holidays.join(", ") : "",
						placeholder: "2026-12-25, 2027-01-01"
					})] }),
					/* @__PURE__ */ jsx("p", {
						className: "form-help",
						children: "Choose weekend and public-holiday rules before applying for this leave type."
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: closeTypeForm,
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : editingType ? "Save changes" : "Save leave type"
						})]
					})
				]
			}, editingType?.id ?? "new-leave-type"),
			applyForm && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					apply(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsx("h2", { children: "Record time away" }),
					/* @__PURE__ */ jsx("p", {
						className: "form-help",
						children: "This adds approved leave to your personal calendar. No company approval is involved. Weekends are excluded by default; edit a leave type to change its rules."
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Leave type", /* @__PURE__ */ jsxs("select", {
						name: "leave_type_id",
						required: true,
						defaultValue: "",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							disabled: true,
							children: "Choose a leave type"
						}), appTypes.map((type) => /* @__PURE__ */ jsxs("option", {
							value: type.id,
							children: [
								type.name,
								" · ",
								type.is_paid === null ? "pay status not set" : type.is_paid ? "paid" : "unpaid"
							]
						}, type.id))]
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["First day away", /* @__PURE__ */ jsx("input", {
							name: "start_date",
							type: "date",
							defaultValue: today(),
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Last day away", /* @__PURE__ */ jsx("input", {
							name: "end_date",
							type: "date",
							defaultValue: today(),
							required: true
						})] })]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Duration", /* @__PURE__ */ jsxs("select", {
						name: "day_fraction",
						children: [/* @__PURE__ */ jsx("option", {
							value: "1",
							children: "Full day(s)"
						}), /* @__PURE__ */ jsx("option", {
							value: "0.5",
							children: "Half day (single date, if enabled for this type)"
						})]
					})] }),
					/* @__PURE__ */ jsxs("label", { children: ["Reason or personal note", /* @__PURE__ */ jsx("textarea", {
						name: "reason",
						rows: 3,
						maxLength: 2e3,
						placeholder: "Optional note"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setApplyForm(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : "Save leave"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsx("section", {
				className: "leave-balance-grid",
				children: types.filter((type) => type.is_active).map((type) => {
					const balance = leaveBalance(Number(type.annual_entitlement ?? 0), leaveApps.filter((app) => app.leave_type_id === type.id), type.accrual_method === "monthly" ? "monthly" : type.accrual_method === "annual" ? "annual" : "none");
					return /* @__PURE__ */ jsxs("article", {
						className: "panel leave-balance-card",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "leave-balance-top",
								children: [
									/* @__PURE__ */ jsx("strong", { children: type.name }),
									/* @__PURE__ */ jsx("span", {
										className: "leave-paid-state",
										children: type.is_paid === null ? "Pay rule unset" : type.is_paid ? "Paid" : "Unpaid"
									}),
									/* @__PURE__ */ jsxs("button", {
										type: "button",
										className: "leave-edit-button",
										onClick: () => openTypeForm(type),
										children: [/* @__PURE__ */ jsx(Pencil, { size: 12 }), "Edit"]
									})
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "leave-remaining",
								children: [type.annual_entitlement === null ? "—" : balance.remaining, /* @__PURE__ */ jsx("span", { children: type.annual_entitlement === null ? "days configured" : "days remaining" })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "leave-balance-foot",
								children: [/* @__PURE__ */ jsx("span", { children: type.annual_entitlement === null ? "Entitlement not set" : `${balance.accrued.toFixed(1)} accrued of ${type.annual_entitlement} days` }), /* @__PURE__ */ jsxs("span", { children: [
									balance.used,
									" used · ",
									balance.pending,
									" pending"
								] })]
							})
						]
					}, type.id);
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "panel leave-applications",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel-header",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-title",
						children: [/* @__PURE__ */ jsx(CalendarDays, {
							size: 14,
							className: "panel-title-icon"
						}), " Time away records"]
					}), /* @__PURE__ */ jsxs("span", {
						className: "history-count",
						children: [apps.length, " records"]
					})]
				}), apps.length ? /* @__PURE__ */ jsx("div", {
					className: "history-scroll",
					children: /* @__PURE__ */ jsxs("table", {
						className: "history-table",
						children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("th", { children: "LEAVE TYPE" }),
							/* @__PURE__ */ jsx("th", { children: "DATES" }),
							/* @__PURE__ */ jsx("th", { children: "DAYS" }),
							/* @__PURE__ */ jsx("th", { children: "REASON" }),
							/* @__PURE__ */ jsx("th", { children: "STATUS" })
						] }) }), /* @__PURE__ */ jsx("tbody", { children: apps.map((app) => /* @__PURE__ */ jsxs("tr", { children: [
							/* @__PURE__ */ jsx("td", { children: app.leave_type?.name ?? types.find((type) => type.id === app.leave_type_id)?.name ?? "Leave" }),
							/* @__PURE__ */ jsxs("td", { children: [app.start_date, app.end_date !== app.start_date ? ` – ${app.end_date}` : ""] }),
							/* @__PURE__ */ jsx("td", { children: Number(app.requested_days) }),
							/* @__PURE__ */ jsx("td", { children: app.reason || "—" }),
							/* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("select", {
								className: `leave-status ${app.status}`,
								"aria-label": `Status for ${app.leave_type?.name ?? "leave"}`,
								value: app.status,
								disabled: !enabled,
								onChange: (e) => void updateStatus(app, e.target.value),
								children: Object.keys(statusNames).map((status) => /* @__PURE__ */ jsx("option", {
									value: status,
									children: statusNames[status]
								}, status))
							}) })
						] }, app.id)) })]
					})
				}) : /* @__PURE__ */ jsxs("div", {
					className: "schedule-empty",
					children: [
						/* @__PURE__ */ jsx(CalendarDays, { size: 19 }),
						/* @__PURE__ */ jsx("strong", { children: "No leave records yet" }),
						/* @__PURE__ */ jsx("span", { children: "Click Apply for leave to add dates you will be away." })
					]
				})]
			})
		]
	});
}
// src/pages/leave.astro
var leave_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Leave,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Leave = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Leave;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let types = [];
	let applications = [];
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const [t, a] = await Promise.all([supabase.from("leave_types").select("id,name,description,is_paid,annual_entitlement,accrual_method,settings,is_active").eq("user_id", user.id).order("name"), supabase.from("leave_applications").select("id,leave_type_id,start_date,end_date,day_fraction,requested_days,reason,status,applied_at,decided_at,leave_type:leave_types(name,is_paid,annual_entitlement)").eq("user_id", user.id).order("applied_at", { ascending: false }).limit(200)]);
		types = t.data ?? [];
		applications = (a.data ?? []).map((row) => ({
			...row,
			leave_type: Array.isArray(row.leave_type) ? row.leave_type[0] ?? null : row.leave_type
		}));
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Leave · FTracking",
		"section": "Leave"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "LeavePanel", LeavePanel, {
		"client:load": true,
		"types": types,
		"applications": applications,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/LeavePanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/leave.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/leave.astro";
var $$url = "/leave";
// \0virtual:astro:page:src/pages/leave@_@astro
var page = () => leave_exports;
export { page };
