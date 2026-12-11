import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useState } from "react";
import { ArrowUpRight, FolderKanban, Plus } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/components/ProjectsPanel.tsx
function ProjectsPanel({ projects: initial, categories, tasks, enabled }) {
	const [projects, setProjects] = useState(initial);
	const [open, setOpen] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const save = async (form) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		try {
			const r = await fetch("/api/projects", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: f.get("name"),
					description: f.get("description"),
					category_id: f.get("category_id"),
					start_date: f.get("start_date"),
					target_date: f.get("target_date")
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error);
			setProjects((old) => [result.project, ...old]);
			setOpen(false);
			form.reset();
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to save project.");
		} finally {
			setBusy(false);
		}
	};
	const setStatus = async (project, status) => {
		setError("");
		try {
			const r = await fetch("/api/projects", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "status",
					id: project.id,
					status
				})
			});
			const result = await r.json();
			if (!r.ok) throw new Error(result.error);
			setProjects((old) => old.map((p) => p.id === project.id ? {
				...p,
				status
			} : p));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Unable to update project.");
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
					/* @__PURE__ */ jsx("h1", { children: "Projects" }),
					/* @__PURE__ */ jsx("p", { children: "Group related tasks and see progress across your work." })
				] }), /* @__PURE__ */ jsxs("button", {
					className: "primary-button",
					disabled: !enabled,
					onClick: () => setOpen((v) => !v),
					children: [/* @__PURE__ */ jsx(Plus, { size: 14 }), open ? "Close" : "New project"]
				})]
			}),
			!enabled && /* @__PURE__ */ jsxs("div", {
				className: "banner",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "banner-copy",
					children: [/* @__PURE__ */ jsx("div", {
						className: "banner-mark",
						children: /* @__PURE__ */ jsx(FolderKanban, { size: 13 })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to manage projects" }), /* @__PURE__ */ jsx("span", { children: "Projects and their task progress will sync to your workspace." })] })]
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
			open && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					save(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsxs("label", { children: ["Project name", /* @__PURE__ */ jsx("input", {
						name: "name",
						required: true,
						maxLength: 120,
						placeholder: "e.g. Website refresh"
					})] }),
					/* @__PURE__ */ jsxs("label", { children: ["Description", /* @__PURE__ */ jsx("input", {
						name: "description",
						placeholder: "What does this project cover?"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Category", /* @__PURE__ */ jsxs("select", {
							name: "category_id",
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "No category"
							}), categories.map((c) => /* @__PURE__ */ jsx("option", {
								value: c.id,
								children: c.name
							}, c.id))]
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Start date", /* @__PURE__ */ jsx("input", {
							type: "date",
							name: "start_date"
						})] })]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Target date", /* @__PURE__ */ jsx("input", {
						type: "date",
						name: "target_date"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							className: "secondary-button",
							type: "button",
							onClick: () => setOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : "Create project"
						})]
					})
				]
			}),
			projects.length ? /* @__PURE__ */ jsx("div", {
				className: "projects-grid",
				children: projects.map((project) => {
					const related = tasks.filter((t) => t.project_id === project.id);
					const done = related.filter((t) => t.status === "completed").length;
					const progress = related.length ? Math.round(done / related.length * 100) : 0;
					const category = categories.find((c) => c.id === project.category_id);
					return /* @__PURE__ */ jsxs("article", {
						className: "panel project-card",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "project-card-top",
								children: [/* @__PURE__ */ jsx("span", {
									className: "project-symbol",
									children: /* @__PURE__ */ jsx(FolderKanban, { size: 16 })
								}), /* @__PURE__ */ jsxs("select", {
									"aria-label": `Status for ${project.name}`,
									value: project.status,
									disabled: !enabled,
									onChange: (e) => void setStatus(project, e.target.value),
									children: [
										/* @__PURE__ */ jsx("option", {
											value: "active",
											children: "Active"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "on_hold",
											children: "On hold"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "completed",
											children: "Completed"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "cancelled",
											children: "Cancelled"
										})
									]
								})]
							}),
							/* @__PURE__ */ jsx("h2", { children: project.name }),
							/* @__PURE__ */ jsx("p", {
								className: "project-description",
								children: project.description || "No description added."
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "project-meta",
								children: [
									category && /* @__PURE__ */ jsx("span", { children: category.name }),
									/* @__PURE__ */ jsxs("span", { children: [
										related.length,
										" ",
										related.length === 1 ? "task" : "tasks"
									] }),
									project.target_date && /* @__PURE__ */ jsxs("span", { children: ["Due ", project.target_date] })
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "project-progress-heading",
								children: [/* @__PURE__ */ jsx("span", { children: "Task progress" }), /* @__PURE__ */ jsxs("strong", { children: [progress, "%"] })]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "project-progress-track",
								children: /* @__PURE__ */ jsx("i", { style: { width: `${progress}%` } })
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "project-foot",
								children: [/* @__PURE__ */ jsxs("span", { children: [done, " completed"] }), /* @__PURE__ */ jsxs("a", {
									href: "/tasks",
									children: ["Open tasks ", /* @__PURE__ */ jsx(ArrowUpRight, { size: 11 })]
								})]
							})
						]
					}, project.id);
				})
			}) : /* @__PURE__ */ jsxs("div", {
				className: "panel schedule-empty project-empty",
				children: [
					/* @__PURE__ */ jsx(FolderKanban, { size: 20 }),
					/* @__PURE__ */ jsx("strong", { children: "No projects yet" }),
					/* @__PURE__ */ jsx("span", { children: "Create a project, then assign tasks to track progress." })
				]
			})
		]
	});
}
// src/pages/projects.astro
var projects_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Projects,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Projects = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Projects;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let projects = [];
	let categories = [];
	let tasks = [];
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const [p, c, t] = await Promise.all([
			supabase.from("projects").select("id,name,description,status,start_date,target_date,category_id").eq("user_id", user.id).order("created_at", { ascending: false }),
			supabase.from("work_categories").select("id,name").eq("user_id", user.id).eq("is_active", true).order("name"),
			supabase.from("tasks").select("project_id,status,estimated_minutes").eq("user_id", user.id)
		]);
		projects = p.data ?? [];
		categories = c.data ?? [];
		tasks = t.data ?? [];
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Projects · FTracking",
		"section": "Projects"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "ProjectsPanel", ProjectsPanel, {
		"client:load": true,
		"projects": projects,
		"categories": categories,
		"tasks": tasks,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/ProjectsPanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/projects.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/projects.astro";
var $$url = "/projects";
// \0virtual:astro:page:src/pages/projects@_@astro
var page = () => projects_exports;
export { page };
