import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useEffect, useMemo, useState } from "react";
import { Check, Circle, Clock3, Play, Plus, Search, SlidersHorizontal, Square } from "lucide-react";
import { n as trackedMinutes, t as taskTimerReadout } from "./work-time_BWxJbCO4.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/components/TasksPanel.tsx
var priorityLabel = {
	low: "Low",
	medium: "Medium",
	high: "High",
	urgent: "Urgent"
};
function TasksPanel({ tasks: initial, projects, entries: initialEntries, activeTimer: initialTimer, enabled }) {
	const [tasks, setTasks] = useState(initial);
	const [entries, setEntries] = useState(initialEntries);
	const [activeTimer, setActiveTimer] = useState(initialTimer);
	const [now, setNow] = useState(Date.now());
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState("open");
	const [projectFilter, setProjectFilter] = useState("all");
	const [showForm, setShowForm] = useState(false);
	const [manualTaskId, setManualTaskId] = useState(null);
	const [confirmTask, setConfirmTask] = useState(null);
	const [completing, setCompleting] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	useEffect(() => {
		const timer = window.setInterval(() => setNow(Date.now()), 1e3);
		return () => window.clearInterval(timer);
	}, []);
	useEffect(() => {
		if (!confirmTask) return;
		const closeOnEscape = (event) => {
			if (event.key === "Escape" && !completing) setConfirmTask(null);
		};
		window.addEventListener("keydown", closeOnEscape);
		return () => window.removeEventListener("keydown", closeOnEscape);
	}, [confirmTask, completing]);
	const visible = useMemo(() => tasks.filter((t) => filter === "all" || (filter === "open" ? !["completed", "cancelled"].includes(t.status) : t.status === filter)).filter((t) => projectFilter === "all" || (projectFilter === "none" ? t.project_id === null : t.project_id === projectFilter)).filter((t) => `${t.title} ${t.description ?? ""}`.toLowerCase().includes(query.toLowerCase())), [
		tasks,
		filter,
		projectFilter,
		query
	]);
	const save = async (form) => {
		setBusy(true);
		setError("");
		const formData = new FormData(form);
		try {
			const r = await fetch("/api/tasks", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					title: formData.get("title"),
					description: formData.get("description"),
					priority: formData.get("priority"),
					due_date: formData.get("due_date"),
					project_id: formData.get("project_id"),
					estimated_minutes: formData.get("estimated_minutes") ? Number(formData.get("estimated_minutes")) : null
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error);
			setTasks((old) => [result.task, ...old]);
			setShowForm(false);
			form.reset();
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to save task.");
		} finally {
			setBusy(false);
		}
	};
	const complete = async () => {
		if (!confirmTask || completing) return;
		setCompleting(true);
		setError("");
		try {
			const r = await fetch("/api/tasks", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "complete",
					id: confirmTask.id
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error);
			setTasks((old) => old.map((item) => item.id === confirmTask.id ? {
				...item,
				status: "completed"
			} : item));
			setConfirmTask(null);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to update task.");
		} finally {
			setCompleting(false);
		}
	};
	const toggleTimer = async (task) => {
		setError("");
		try {
			const stopping = activeTimer?.task_id === task.id;
			const r = await fetch("/api/time-entries", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(stopping ? {
					action: "stop",
					id: activeTimer.id
				} : {
					action: "start",
					task_id: task.id
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error);
			if (stopping) {
				setEntries((old) => old.map((entry) => entry.id === activeTimer.id ? result.entry : entry));
				setActiveTimer(null);
			} else {
				setEntries((old) => [result.entry, ...old]);
				setActiveTimer(result.entry);
			}
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to update task timer.");
		}
	};
	const saveManual = async (form) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		try {
			const r = await fetch("/api/time-entries", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "manual",
					task_id: manualTaskId,
					duration_minutes: Number(f.get("duration_minutes")),
					entry_date: f.get("entry_date"),
					description: f.get("description")
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error);
			setEntries((old) => [result.entry, ...old]);
			setManualTaskId(null);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to save tracked time.");
		} finally {
			setBusy(false);
		}
	};
	const trackedMinutes$1 = (taskId) => trackedMinutes(entries.filter((entry) => entry.task_id === taskId), now);
	const timerReadout = (taskId, estimate) => taskTimerReadout(entries.filter((entry) => entry.task_id === taskId), estimate, now);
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
					/* @__PURE__ */ jsx("h1", { children: "Tasks" }),
					/* @__PURE__ */ jsx("p", { children: "Keep priorities visible and move work forward one step at a time." })
				] }), /* @__PURE__ */ jsxs("button", {
					className: "primary-button",
					disabled: !enabled,
					onClick: () => setShowForm((v) => !v),
					children: [/* @__PURE__ */ jsx(Plus, { size: 14 }), showForm ? "Close" : "New task"]
				})]
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(Circle, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to create and track tasks" }), /* @__PURE__ */ jsx("span", { children: "Once connected, tasks will sync across your signed-in devices." })] })]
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
			showForm && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					save(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsxs("label", { children: ["Task title", /* @__PURE__ */ jsx("input", {
						name: "title",
						required: true,
						maxLength: 180,
						placeholder: "What needs to get done?"
					})] }),
					/* @__PURE__ */ jsxs("label", { children: ["Description", /* @__PURE__ */ jsx("input", {
						name: "description",
						placeholder: "Add a short note (optional)"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Priority", /* @__PURE__ */ jsxs("select", {
							name: "priority",
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "medium",
									children: "Medium"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "high",
									children: "High"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "urgent",
									children: "Urgent"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "low",
									children: "Low"
								})
							]
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Due date", /* @__PURE__ */ jsx("input", {
							name: "due_date",
							type: "date"
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Estimated minutes", /* @__PURE__ */ jsx("input", {
							name: "estimated_minutes",
							type: "number",
							min: "0",
							step: "1",
							placeholder: "Optional"
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Project", /* @__PURE__ */ jsxs("select", {
							name: "project_id",
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "No project"
							}), projects.filter((project) => project.status === "active").map((project) => /* @__PURE__ */ jsx("option", {
								value: project.id,
								children: project.name
							}, project.id))]
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setShowForm(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							type: "submit",
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : "Save task"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "tasks-toolbar",
				children: [/* @__PURE__ */ jsxs("label", {
					className: "task-search",
					children: [/* @__PURE__ */ jsx(Search, { size: 14 }), /* @__PURE__ */ jsx("input", {
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Search tasks"
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "task-filter-group",
					children: [/* @__PURE__ */ jsxs("label", {
						className: "task-filter",
						children: [
							/* @__PURE__ */ jsx(SlidersHorizontal, { size: 13 }),
							/* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: "Filter tasks by status"
							}),
							/* @__PURE__ */ jsxs("select", {
								value: filter,
								onChange: (e) => setFilter(e.target.value),
								children: [
									/* @__PURE__ */ jsx("option", {
										value: "open",
										children: "Open tasks"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "all",
										children: "All tasks"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "in_progress",
										children: "In progress"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "completed",
										children: "Completed"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "on_hold",
										children: "On hold"
									})
								]
							})
						]
					}), /* @__PURE__ */ jsxs("label", {
						className: "task-filter",
						children: [/* @__PURE__ */ jsx("span", {
							className: "sr-only",
							children: "Filter tasks by project"
						}), /* @__PURE__ */ jsxs("select", {
							value: projectFilter,
							onChange: (e) => setProjectFilter(e.target.value),
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "all",
									children: "All projects"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "none",
									children: "No project"
								}),
								projects.map((project) => /* @__PURE__ */ jsx("option", {
									value: project.id,
									children: project.name
								}, project.id))
							]
						})]
					})]
				})]
			}),
			manualTaskId && /* @__PURE__ */ jsxs("form", {
				className: "manual-time-form",
				onSubmit: (e) => {
					e.preventDefault();
					saveManual(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "manual-time-heading",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("strong", { children: ["Log time for ", tasks.find((t) => t.id === manualTaskId)?.title] }), /* @__PURE__ */ jsx("span", { children: "Add time if you forgot to run the task timer." })] }), /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "schedule-cancel",
							"aria-label": "Close time form",
							onClick: () => setManualTaskId(null),
							children: "×"
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Date", /* @__PURE__ */ jsx("input", {
							name: "entry_date",
							type: "date",
							defaultValue: new Intl.DateTimeFormat("en-CA", {
								timeZone: "Asia/Colombo",
								year: "numeric",
								month: "2-digit",
								day: "2-digit"
							}).format(/* @__PURE__ */ new Date()),
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Duration in minutes", /* @__PURE__ */ jsx("input", {
							name: "duration_minutes",
							type: "number",
							min: "1",
							max: "1440",
							step: "1",
							required: true,
							placeholder: "60"
						})] })]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Description", /* @__PURE__ */ jsx("input", {
						name: "description",
						maxLength: 500,
						placeholder: "What did you work on? (optional)"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setManualTaskId(null),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : "Save time"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "panel task-list-panel",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel-header",
					children: [/* @__PURE__ */ jsx("div", {
						className: "panel-title",
						children: filter === "completed" ? "Completed tasks" : "Your tasks"
					}), /* @__PURE__ */ jsxs("span", {
						className: "history-count",
						children: [
							visible.length,
							" ",
							visible.length === 1 ? "task" : "tasks"
						]
					})]
				}), visible.length ? /* @__PURE__ */ jsx("div", {
					className: "task-list",
					children: visible.map((task) => {
						const project = projects.find((p) => p.id === task.project_id);
						const running = activeTimer?.task_id === task.id;
						const timerBlocked = Boolean(activeTimer && !running);
						const minutes = trackedMinutes$1(task.id);
						return /* @__PURE__ */ jsxs("div", {
							className: "task-list-row",
							children: [
								/* @__PURE__ */ jsx("button", {
									className: `task-check ${task.status === "completed" ? "checked" : ""}`,
									"aria-label": `Mark ${task.title} completed`,
									disabled: !enabled || task.status === "completed",
									onClick: () => setConfirmTask(task),
									children: task.status === "completed" ? /* @__PURE__ */ jsx(Check, { size: 12 }) : /* @__PURE__ */ jsx(Circle, { size: 14 })
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "task-list-copy",
									children: [/* @__PURE__ */ jsx("strong", {
										className: task.status === "completed" ? "struck" : "",
										children: task.title
									}), /* @__PURE__ */ jsxs("span", { children: [
										project?.name ?? "No project",
										" · ",
										Math.floor(minutes / 60),
										"h ",
										Math.floor(minutes % 60),
										"m tracked",
										running && /* @__PURE__ */ jsxs("b", {
											className: "task-timer-readout",
											children: [" · Running: ", timerReadout(task.id, task.estimated_minutes)]
										})
									] })]
								}),
								/* @__PURE__ */ jsx("button", {
									className: `timer-button ${running ? "running" : ""}`,
									"aria-label": running ? `Stop timer for ${task.title}` : `Start timer for ${task.title}`,
									title: running ? "Stop timer" : "Start timer",
									disabled: !enabled || timerBlocked || task.status === "completed" || task.status === "cancelled",
									onClick: () => void toggleTimer(task),
									children: running ? /* @__PURE__ */ jsx(Square, { size: 12 }) : /* @__PURE__ */ jsx(Play, { size: 12 })
								}),
								/* @__PURE__ */ jsx("button", {
									className: "timer-button manual-timer-button",
									"aria-label": `Add time for ${task.title}`,
									title: "Add time manually",
									disabled: !enabled || task.status === "completed" || task.status === "cancelled",
									onClick: () => setManualTaskId(task.id),
									children: /* @__PURE__ */ jsx(Clock3, { size: 12 })
								}),
								/* @__PURE__ */ jsxs("span", {
									className: `task-priority ${task.priority}`,
									children: [/* @__PURE__ */ jsx("i", {}), priorityLabel[task.priority] ?? task.priority]
								}),
								/* @__PURE__ */ jsx("span", {
									className: "task-due",
									children: task.due_date ?? "No due date"
								}),
								/* @__PURE__ */ jsx("span", {
									className: `task-status ${task.status === "in_progress" ? "progress" : ""}`,
									children: task.status.replaceAll("_", " ")
								})
							]
						}, task.id);
					})
				}) : /* @__PURE__ */ jsx("div", {
					className: "tasks-empty",
					children: tasks.length ? "No tasks match your filters." : "No tasks yet. Add one to start organizing your work."
				})]
			}),
			confirmTask && /* @__PURE__ */ jsx("div", {
				className: "task-confirm-backdrop",
				onMouseDown: (event) => {
					if (event.target === event.currentTarget && !completing) setConfirmTask(null);
				},
				children: /* @__PURE__ */ jsxs("section", {
					className: "task-confirm-dialog",
					role: "alertdialog",
					"aria-modal": "true",
					"aria-labelledby": "task-confirm-title",
					"aria-describedby": "task-confirm-description",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "task-confirm-mark",
							children: /* @__PURE__ */ jsx(Check, { size: 17 })
						}),
						/* @__PURE__ */ jsx("h2", {
							id: "task-confirm-title",
							children: "Complete this task?"
						}),
						/* @__PURE__ */ jsxs("p", {
							id: "task-confirm-description",
							children: [/* @__PURE__ */ jsx("strong", { children: confirmTask.title }), " will be moved to Completed."]
						}),
						error && /* @__PURE__ */ jsx("p", {
							role: "alert",
							className: "task-confirm-error",
							children: error
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "task-confirm-actions",
							children: [/* @__PURE__ */ jsx("button", {
								className: "secondary-button",
								type: "button",
								disabled: completing,
								onClick: () => setConfirmTask(null),
								children: "Keep task open"
							}), /* @__PURE__ */ jsx("button", {
								className: "primary-button",
								type: "button",
								disabled: completing,
								onClick: () => void complete(),
								children: completing ? "Saving…" : "Yes, complete task"
							})]
						})
					]
				})
			})
		]
	});
}
// src/pages/tasks.astro
var tasks_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Tasks,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Tasks = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Tasks;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let tasks = [];
	let projects = [];
	let entries = [];
	let activeTimer = null;
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const [taskRows, projectRows, timeRows, activeRow] = await Promise.all([
			supabase.from("tasks").select("id,title,description,status,priority,due_date,project_id,estimated_minutes").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100),
			supabase.from("projects").select("id,name,status").eq("user_id", user.id).order("name"),
			supabase.from("task_time_entries").select("id,task_id,project_id,duration_minutes,started_at,ended_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(2e3),
			supabase.from("task_time_entries").select("id,task_id,project_id,duration_minutes,started_at,ended_at").eq("user_id", user.id).not("started_at", "is", null).is("ended_at", null).maybeSingle()
		]);
		tasks = taskRows.data ?? [];
		projects = projectRows.data ?? [];
		entries = timeRows.data ?? [];
		activeTimer = activeRow.data;
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Tasks · FTracking",
		"section": "Tasks & projects"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "TasksPanel", TasksPanel, {
		"client:load": true,
		"tasks": tasks,
		"projects": projects,
		"entries": entries,
		"activeTimer": activeTimer,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/TasksPanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/tasks.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/tasks.astro";
var $$url = "/tasks";
// \0virtual:astro:page:src/pages/tasks@_@astro
var page = () => tasks_exports;
export { page };
