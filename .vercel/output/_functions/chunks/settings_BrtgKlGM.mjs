import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useState } from "react";
import { Bell, CalendarDays, Check, Plus, Settings2, Tag } from "lucide-react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { i as googleRedirectUri, r as googleConfig } from "./google-calendar_CZ0BZTut.mjs";
// src/components/SettingsPanel.tsx
var noticeTypes = [
	[
		"schedule_reminders",
		"Upcoming schedules",
		"Shows your FTracking schedules for the next 8 days."
	],
	[
		"task_deadlines",
		"Task deadlines",
		"Shows open tasks that are overdue or due today."
	],
	[
		"attendance_reminders",
		"Incomplete attendance",
		"Shows check-in sessions that still need a checkout."
	],
	[
		"leave_updates",
		"Leave status updates",
		"Shows saved changes to the status of a leave record."
	],
	[
		"salary_reminders",
		"Salary reminders",
		"Shows outstanding salary and saved payment status updates."
	],
	[
		"calendar_errors",
		"Calendar sync errors",
		"Shows Google Calendar sync failures in your inbox."
	]
];
function SettingsPanel({ profile, preferences, categories: initialCategories, google, calendarNotice, callbackUri, calendarConfigured, enabled }) {
	const [categories, setCategories] = useState(initialCategories);
	const [message, setMessage] = useState(calendarNotice === "connected" ? "Google Calendar connected. Select Sync now to sync your schedules." : calendarNotice === "not-configured" ? "Google Calendar is not configured yet. Follow the setup steps below and restart the app server." : calendarNotice === "error" ? "Google Calendar authorization failed. Check the callback URL, OAuth test-user access, and server credentials." : "");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	const [calendarBusy, setCalendarBusy] = useState(false);
	const [calendarState, setCalendarState] = useState(google?.status ?? "disconnected");
	const [lastSync, setLastSync] = useState(google?.last_synced_at ?? null);
	const [syncStats, setSyncStats] = useState("");
	const [categoryForm, setCategoryForm] = useState(false);
	const notifications = preferences.notifications ?? Object.fromEntries(noticeTypes.map(([key]) => [key, true]));
	const save = async (body) => {
		const r = await fetch("/api/settings", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		});
		const data = await r.json();
		if (!r.ok) throw new Error(data.error ?? "Could not save settings.");
		return data;
	};
	const submitProfile = async (form) => {
		setBusy(true);
		setError("");
		setMessage("");
		const f = new FormData(form);
		try {
			await save({
				action: "profile",
				display_name: f.get("display_name"),
				timezone: f.get("timezone"),
				currency: f.get("currency")
			});
			setMessage("Profile settings saved.");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to save profile.");
		} finally {
			setBusy(false);
		}
	};
	const submitNotifications = async (form) => {
		setBusy(true);
		setError("");
		setMessage("");
		const f = new FormData(form);
		try {
			await save({
				action: "notifications",
				enabled: f.getAll("enabled")
			});
			setMessage("Notification preferences saved.");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to save notifications.");
		} finally {
			setBusy(false);
		}
	};
	const submitCategory = async (form) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		try {
			const data = await save({
				action: "category",
				name: f.get("name"),
				description: f.get("description"),
				color: f.get("color")
			});
			setCategories((old) => [...old, data.category].sort((a, b) => a.name.localeCompare(b.name)));
			form.reset();
			setCategoryForm(false);
			setMessage("Work category added.");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to save category.");
		} finally {
			setBusy(false);
		}
	};
	const toggleCategory = async (category) => {
		try {
			const data = await save({
				action: "category",
				id: category.id,
				name: category.name,
				color: category.color,
				is_active: !category.is_active
			});
			setCategories((old) => old.map((c) => c.id === category.id ? data.category : c));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to update work category.");
		}
	};
	const syncCalendar = async () => {
		setCalendarBusy(true);
		setError("");
		setSyncStats("");
		try {
			const r = await fetch("/api/google/sync", { method: "POST" });
			const data = await r.json();
			if (!r.ok) throw new Error(data.error ?? "Calendar sync failed.");
			setLastSync(data.last_synced_at);
			setCalendarState("connected");
			setSyncStats(`${data.written} schedules synced · ${data.imported} Google events received${data.errors ? ` · ${data.errors} schedule errors` : ""}`);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Calendar sync failed.");
		} finally {
			setCalendarBusy(false);
		}
	};
	const disconnectCalendar = async () => {
		setCalendarBusy(true);
		setError("");
		try {
			const r = await fetch("/api/google/disconnect", { method: "POST" });
			const data = await r.json();
			if (!r.ok) throw new Error(data.error ?? "Could not disconnect Calendar.");
			setCalendarState("disconnected");
			setLastSync(null);
			setMessage("Google Calendar disconnected.");
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not disconnect Calendar.");
		} finally {
			setCalendarBusy(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "page-content",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "page-heading",
				children: /* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "eyebrow",
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "PREFERENCES"]
					}),
					/* @__PURE__ */ jsx("h1", { children: "Settings" }),
					/* @__PURE__ */ jsx("p", { children: "Manage your profile, reminders, and personal integrations." })
				] })
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(Settings2, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to configure settings" }), /* @__PURE__ */ jsx("span", { children: "Your preferences and categories are saved to your private profile." })] })]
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
			message && /* @__PURE__ */ jsxs("p", {
				className: "settings-message",
				role: "status",
				children: [/* @__PURE__ */ jsx(Check, { size: 13 }), message]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "settings-grid",
				children: [
					/* @__PURE__ */ jsxs("section", {
						className: "panel settings-section",
						children: [/* @__PURE__ */ jsx("div", {
							className: "panel-header",
							children: /* @__PURE__ */ jsxs("div", {
								className: "panel-title",
								children: [/* @__PURE__ */ jsx(Settings2, {
									size: 14,
									className: "panel-title-icon"
								}), "Profile & regional defaults"]
							})
						}), /* @__PURE__ */ jsxs("form", {
							className: "settings-form",
							onSubmit: (e) => {
								e.preventDefault();
								submitProfile(e.currentTarget);
							},
							children: [
								/* @__PURE__ */ jsxs("label", { children: ["Display name", /* @__PURE__ */ jsx("input", {
									name: "display_name",
									maxLength: 100,
									defaultValue: profile?.display_name ?? "",
									placeholder: "Your name"
								})] }),
								/* @__PURE__ */ jsxs("div", {
									className: "task-form-row",
									children: [/* @__PURE__ */ jsxs("label", { children: [
										"Timezone",
										/* @__PURE__ */ jsx("input", {
											name: "timezone",
											defaultValue: profile?.timezone ?? "Asia/Colombo",
											required: true,
											placeholder: "Asia/Colombo"
										}),
										/* @__PURE__ */ jsx("span", {
											className: "form-help",
											children: "Use an IANA timezone identifier."
										})
									] }), /* @__PURE__ */ jsxs("label", { children: ["Currency", /* @__PURE__ */ jsx("input", {
										name: "currency",
										defaultValue: profile?.currency ?? "LKR",
										pattern: "[A-Z]{3}",
										maxLength: 3,
										required: true
									})] })]
								}),
								/* @__PURE__ */ jsx("button", {
									className: "primary-button",
									disabled: !enabled || busy,
									children: "Save profile"
								})
							]
						})]
					}),
					/* @__PURE__ */ jsxs("section", {
						className: "panel settings-section",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "panel-header",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "panel-title",
								children: [/* @__PURE__ */ jsx(Bell, {
									size: 14,
									className: "panel-title-icon"
								}), "In-app notification settings"]
							}), /* @__PURE__ */ jsx("a", {
								className: "panel-action",
								href: "/notifications",
								children: "Open inbox"
							})]
						}), /* @__PURE__ */ jsxs("form", {
							className: "settings-form notification-preferences",
							onSubmit: (e) => {
								e.preventDefault();
								submitNotifications(e.currentTarget);
							},
							children: [
								noticeTypes.map(([key, label, description]) => /* @__PURE__ */ jsxs("label", {
									className: "notification-preference",
									children: [/* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("strong", { children: label }), /* @__PURE__ */ jsx("small", { children: description })] }), /* @__PURE__ */ jsx("input", {
										type: "checkbox",
										name: "enabled",
										value: key,
										defaultChecked: notifications[key] !== false
									})]
								}, key)),
								/* @__PURE__ */ jsx("p", {
									className: "form-help",
									children: "These are cards inside the Notifications page. They do not send email, SMS, or browser push messages. Some reminders are generated when you open the inbox; save your choices here first."
								}),
								/* @__PURE__ */ jsx("button", {
									className: "primary-button",
									disabled: !enabled || busy,
									children: busy ? "Saving…" : "Save notification settings"
								})
							]
						})]
					}),
					/* @__PURE__ */ jsxs("section", {
						className: "panel settings-section category-settings",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "panel-header",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "panel-title",
									children: [/* @__PURE__ */ jsx(Tag, {
										size: 14,
										className: "panel-title-icon"
									}), "Work categories"]
								}), /* @__PURE__ */ jsxs("button", {
									className: "panel-action",
									disabled: !enabled,
									onClick: () => setCategoryForm((v) => !v),
									children: [/* @__PURE__ */ jsx(Plus, { size: 12 }), "Add category"]
								})]
							}),
							categoryForm && /* @__PURE__ */ jsxs("form", {
								className: "settings-form category-form",
								onSubmit: (e) => {
									e.preventDefault();
									submitCategory(e.currentTarget);
								},
								children: [
									/* @__PURE__ */ jsxs("label", { children: ["Name", /* @__PURE__ */ jsx("input", {
										name: "name",
										maxLength: 100,
										required: true
									})] }),
									/* @__PURE__ */ jsxs("label", { children: ["Description", /* @__PURE__ */ jsx("input", {
										name: "description",
										maxLength: 300
									})] }),
									/* @__PURE__ */ jsxs("label", { children: ["Color", /* @__PURE__ */ jsx("input", {
										name: "color",
										type: "color",
										defaultValue: "#4b8a68"
									})] }),
									/* @__PURE__ */ jsx("button", {
										className: "primary-button",
										disabled: busy,
										children: "Save category"
									})
								]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "settings-categories",
								children: categories.map((category) => /* @__PURE__ */ jsxs("div", {
									className: `settings-category ${!category.is_active ? "inactive" : ""}`,
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "category-color",
											style: { background: category.color }
										}),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: category.name }), /* @__PURE__ */ jsx("small", { children: category.description || "Personal work category" })] }),
										/* @__PURE__ */ jsx("button", {
											className: "secondary-button",
											disabled: !enabled,
											onClick: () => void toggleCategory(category),
											children: category.is_active ? "Disable" : "Enable"
										})
									]
								}, category.id))
							})
						]
					}),
					/* @__PURE__ */ jsxs("section", {
						className: "panel settings-section calendar-settings",
						children: [
							/* @__PURE__ */ jsx("div", {
								className: "panel-header",
								children: /* @__PURE__ */ jsxs("div", {
									className: "panel-title",
									children: [/* @__PURE__ */ jsx(CalendarDays, {
										size: 14,
										className: "panel-title-icon"
									}), "Google Calendar"]
								})
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "integration-status",
								children: [/* @__PURE__ */ jsx("span", { className: `connection-dot ${calendarState === "connected" ? "connected" : ""}` }), /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("strong", { children: calendarState === "connected" ? "Connected to your primary calendar" : "Not connected" }),
									/* @__PURE__ */ jsx("span", { children: lastSync ? `Last sync ${new Date(lastSync).toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}` : "Connect your personal Google account below." }),
									syncStats && /* @__PURE__ */ jsx("small", { children: syncStats })
								] })]
							}),
							calendarState === "connected" ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("p", {
								className: "calendar-sync-help",
								children: [
									"This FTracking account is connected to its own Google account. Sync runs when you click ",
									/* @__PURE__ */ jsx("strong", { children: "Sync now" }),
									"; it does not run in the background. FTracking schedules are sent to your primary calendar. Google events are stored as sync records and do not become FTracking work schedules."
								]
							}), /* @__PURE__ */ jsxs("div", {
								className: "calendar-actions",
								children: [/* @__PURE__ */ jsx("button", {
									className: "secondary-button",
									disabled: !enabled || calendarBusy,
									onClick: () => void syncCalendar(),
									children: calendarBusy ? "Syncing…" : "Sync now"
								}), /* @__PURE__ */ jsx("button", {
									className: "secondary-button",
									disabled: !enabled || calendarBusy,
									onClick: () => void disconnectCalendar(),
									children: "Disconnect"
								})]
							})] }) : calendarConfigured ? /* @__PURE__ */ jsxs("div", {
								className: "calendar-setup",
								children: [/* @__PURE__ */ jsx("p", {
									className: "calendar-user-help",
									children: "Connect the Google account you want linked to this FTracking login. This does not change how you sign in to FTracking. On another device, sign in to the same FTracking account; connect again only if that account has not been linked yet."
								}), /* @__PURE__ */ jsx("a", {
									className: "secondary-button calendar-connect",
									href: "/api/google/connect",
									children: "Connect my Google Calendar"
								})]
							}) : /* @__PURE__ */ jsxs("div", {
								className: "calendar-setup",
								children: [
									/* @__PURE__ */ jsx("strong", { children: "Calendar has not been enabled for this installation" }),
									/* @__PURE__ */ jsx("p", {
										className: "calendar-user-help",
										children: "The app owner needs to configure the shared Google OAuth client once. After that, each person only connects their own Google account here."
									}),
									/* @__PURE__ */ jsxs("details", { children: [/* @__PURE__ */ jsx("summary", { children: "Setup instructions for the app owner" }), /* @__PURE__ */ jsxs("ol", { children: [
										/* @__PURE__ */ jsxs("li", { children: [
											"In Google Cloud, create a project and enable the ",
											/* @__PURE__ */ jsx("b", { children: "Google Calendar API" }),
											"."
										] }),
										/* @__PURE__ */ jsx("li", { children: "Configure OAuth consent and add a test user while the app remains in testing." }),
										/* @__PURE__ */ jsxs("li", { children: [
											"Create a ",
											/* @__PURE__ */ jsx("b", { children: "Web application" }),
											" OAuth client and register this exact Authorized redirect URI:",
											/* @__PURE__ */ jsx("code", { children: callbackUri })
										] }),
										/* @__PURE__ */ jsxs("li", { children: [
											"Set ",
											/* @__PURE__ */ jsx("code", { children: "GOOGLE_CLIENT_ID" }),
											", ",
											/* @__PURE__ */ jsx("code", { children: "GOOGLE_CLIENT_SECRET" }),
											", and ",
											/* @__PURE__ */ jsx("code", { children: "GOOGLE_TOKEN_ENCRYPTION_KEY" }),
											" in the server environment, then restart."
										] })
									] })] })
								]
							}),
							/* @__PURE__ */ jsx("p", {
								className: "form-help",
								children: "Calendar access is optional. Tokens are encrypted on the server. FTracking uses your primary calendar and does not sync automatically in the background."
							})
						]
					})
				]
			})
		]
	});
}
// src/pages/settings.astro
var settings_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Settings,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Settings = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Settings;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let profile = null;
	let preferences = {};
	let categories = [];
	let google = null;
	let enabled = false;
	let calendarConfigured = false;
	try {
		googleConfig();
		calendarConfigured = true;
	} catch {}
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const [p, s, c, g] = await Promise.all([
			supabase.from("profiles").select("id,display_name,timezone,currency").eq("id", user.id).maybeSingle(),
			supabase.from("user_settings").select("preferences").eq("user_id", user.id).maybeSingle(),
			supabase.from("work_categories").select("id,name,description,color,is_active").eq("user_id", user.id).order("name"),
			supabase.from("calendar_integrations").select("id,provider,calendar_id,status,last_synced_at,settings").eq("user_id", user.id).eq("provider", "google").maybeSingle()
		]);
		profile = p.data;
		preferences = s.data?.preferences ?? {};
		categories = c.data ?? [];
		google = g.data;
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Settings · FTracking",
		"section": "Settings"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "SettingsPanel", SettingsPanel, {
		"client:load": true,
		"profile": profile,
		"preferences": preferences,
		"categories": categories,
		"google": google ? {
			provider: google.provider,
			status: google.status,
			calendar_id: google.calendar_id,
			last_synced_at: google.last_synced_at
		} : null,
		"calendarNotice": Astro.url.searchParams.get("calendar") ?? "",
		"callbackUri": googleRedirectUri(Astro.url.origin),
		"calendarConfigured": calendarConfigured,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/SettingsPanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/settings.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/settings.astro";
var $$url = "/settings";
// \0virtual:astro:page:src/pages/settings@_@astro
var page = () => settings_exports;
export { page };
