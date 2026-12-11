import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { C as renderComponent, O as renderTemplate } from "./sequence_CR7qIomR.mjs";
import { n as createComponent } from "./global_BQ9xetar.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { t as $$AppLayout } from "./AppLayout_DbcBjx82.mjs";
import { useState } from "react";
import { Calculator, CircleDollarSign, Plus, ShieldCheck, Trash2, Wallet } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/components/SalaryPanel.tsx
var dateToday = () => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Asia/Colombo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(/* @__PURE__ */ new Date());
var formatMoney = (n, currency) => {
	try {
		return new Intl.NumberFormat("en-LK", {
			style: "currency",
			currency,
			maximumFractionDigits: 2
		}).format(Number(n));
	} catch {
		return `${currency} ${Number(n).toFixed(2)}`;
	}
};
function SalaryPanel({ profiles: initialProfiles, allowances: initialAllowances, deductions: initialDeductions, records: initialRecords, enabled }) {
	const [profiles, setProfiles] = useState(initialProfiles);
	const [allowances, setAllowances] = useState(initialAllowances);
	const [deductions, setDeductions] = useState(initialDeductions);
	const [records, setRecords] = useState(initialRecords);
	const [profileForm, setProfileForm] = useState(false);
	const [compForm, setCompForm] = useState(false);
	const [calcForm, setCalcForm] = useState(false);
	const [paymentFor, setPaymentFor] = useState(null);
	const [busy, setBusy] = useState(false);
	const [deletingItem, setDeletingItem] = useState(null);
	const [error, setError] = useState("");
	profiles[0];
	const call = async (body) => {
		const r = await fetch("/api/salary", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		});
		const data = await r.json();
		if (!r.ok) throw new Error(data.error ?? "Salary operation failed.");
		return data;
	};
	const saveProfile = async (form) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		try {
			const data = await call({
				action: "create-profile",
				name: f.get("name"),
				method: f.get("method"),
				base_amount: Number(f.get("base_amount")),
				payment_frequency: f.get("payment_frequency"),
				currency: f.get("currency"),
				working_days_per_month: f.get("working_days_per_month"),
				standard_hours: f.get("standard_hours"),
				effective_from: f.get("effective_from")
			});
			setProfiles((old) => [data.profile, ...old].sort((a, b) => b.effective_from.localeCompare(a.effective_from)));
			setProfileForm(false);
			form.reset();
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not save salary profile.");
		} finally {
			setBusy(false);
		}
	};
	const saveComp = async (form) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		try {
			const item = (await call({
				action: "compensation",
				kind: f.get("kind"),
				salary_profile_id: f.get("salary_profile_id"),
				name: f.get("name"),
				amount: Number(f.get("amount")),
				effective_from: f.get("effective_from"),
				is_taxable: f.get("is_taxable") === "on"
			})).compensation;
			if (f.get("kind") === "allowance") setAllowances((old) => [item, ...old]);
			else setDeductions((old) => [item, ...old]);
			setCompForm(false);
			form.reset();
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not save salary item.");
		} finally {
			setBusy(false);
		}
	};
	const removeComp = async (id, kind) => {
		const label = kind === "allowance" ? "allowance" : "deduction";
		if (!window.confirm(`Remove this ${label}? Existing salary calculations will stay unchanged.`)) return;
		setDeletingItem(id);
		setError("");
		try {
			await call({
				action: "delete-compensation",
				id,
				kind
			});
			if (kind === "allowance") setAllowances((old) => old.filter((item) => item.id !== id));
			else setDeductions((old) => old.filter((item) => item.id !== id));
		} catch (e) {
			setError(e instanceof Error ? e.message : `Could not remove ${label}.`);
		} finally {
			setDeletingItem(null);
		}
	};
	const generate = async (form) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		try {
			const data = await call({
				action: "generate",
				salary_profile_id: f.get("salary_profile_id"),
				period_start: f.get("period_start"),
				period_end: f.get("period_end"),
				salary_hours: f.get("salary_hours") ? Number(f.get("salary_hours")) : void 0
			});
			setRecords((old) => [data.record, ...old.filter((x) => x.id !== data.record.id)].sort((a, b) => b.period_start.localeCompare(a.period_start)));
			setCalcForm(false);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not calculate salary.");
		} finally {
			setBusy(false);
		}
	};
	const payment = async (form, recordId) => {
		setBusy(true);
		setError("");
		const f = new FormData(form);
		try {
			const data = await call({
				action: "payment",
				salary_record_id: recordId,
				amount: Number(f.get("amount")),
				paid_at: f.get("paid_at"),
				reference: f.get("reference"),
				notes: f.get("notes")
			});
			setRecords((old) => old.map((r) => r.id === recordId ? {
				...r,
				salary_payments: [data.payment, ...r.salary_payments]
			} : r));
			setPaymentFor(null);
			form.reset();
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not record payment.");
		} finally {
			setBusy(false);
		}
	};
	const paymentStatus = async (row, p, status) => {
		setError("");
		try {
			const data = await call({
				action: "payment-status",
				id: p.id,
				status
			});
			setRecords((old) => old.map((r) => r.id === row.id ? {
				...r,
				salary_payments: r.salary_payments.map((x) => x.id === p.id ? data.payment : x)
			} : r));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not update payment.");
		}
	};
	const finalize = async (row) => {
		setError("");
		try {
			await call({
				action: "finalize",
				id: row.id
			});
			setRecords((old) => old.map((r) => r.id === row.id ? {
				...r,
				status: "finalized",
				finalized_at: (/* @__PURE__ */ new Date()).toISOString()
			} : r));
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not finalize salary.");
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
						children: [/* @__PURE__ */ jsx("span", { className: "eyebrow-dot" }), "PERSONAL FINANCES"]
					}),
					/* @__PURE__ */ jsx("h1", { children: "Salary & payments" }),
					/* @__PURE__ */ jsx("p", { children: "Keep configured pay, calculated salary, and verified receipts separate." })
				] }), /* @__PURE__ */ jsxs("div", {
					className: "heading-actions",
					children: [/* @__PURE__ */ jsxs("button", {
						className: "secondary-button",
						disabled: !enabled || !profiles.length,
						onClick: () => setCompForm((v) => !v),
						children: [/* @__PURE__ */ jsx(Plus, { size: 13 }), "Allowance / deduction"]
					}), /* @__PURE__ */ jsxs("button", {
						className: "primary-button",
						disabled: !enabled || !profiles.length,
						onClick: () => setCalcForm((v) => !v),
						children: [/* @__PURE__ */ jsx(Calculator, { size: 13 }), "Calculate pay"]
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
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: "Connect Supabase to configure salary" }), /* @__PURE__ */ jsx("span", { children: "Salary and payment records stay private to your account." })] })]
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
			!profiles.length && /* @__PURE__ */ jsxs("div", {
				className: "panel salary-empty",
				children: [
					/* @__PURE__ */ jsx(CircleDollarSign, { size: 20 }),
					/* @__PURE__ */ jsx("strong", { children: "No salary profile configured" }),
					/* @__PURE__ */ jsx("span", { children: "Add an effective-dated profile. Company policy values are not prefilled." }),
					/* @__PURE__ */ jsxs("button", {
						className: "primary-button",
						disabled: !enabled,
						onClick: () => setProfileForm(true),
						children: [/* @__PURE__ */ jsx(Plus, { size: 13 }), "Configure salary"]
					})
				]
			}),
			profileForm && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					saveProfile(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsx("h2", { children: "Salary profile" }),
					/* @__PURE__ */ jsxs("label", { children: ["Profile name", /* @__PURE__ */ jsx("input", {
						name: "name",
						required: true,
						maxLength: 100,
						defaultValue: "Primary salary"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Calculation method", /* @__PURE__ */ jsxs("select", {
							name: "method",
							children: [/* @__PURE__ */ jsx("option", {
								value: "monthly",
								children: "Fixed monthly salary"
							}), /* @__PURE__ */ jsx("option", {
								value: "hourly",
								children: "Hourly salary"
							})]
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Base amount", /* @__PURE__ */ jsx("input", {
							name: "base_amount",
							type: "number",
							min: "0",
							step: "0.01",
							required: true
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Currency (ISO code)", /* @__PURE__ */ jsx("input", {
							name: "currency",
							defaultValue: "LKR",
							pattern: "[A-Z]{3}",
							maxLength: 3,
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Payment frequency", /* @__PURE__ */ jsxs("select", {
							name: "payment_frequency",
							children: [
								/* @__PURE__ */ jsx("option", {
									value: "monthly",
									children: "Monthly"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "weekly",
									children: "Weekly"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "biweekly",
									children: "Biweekly"
								}),
								/* @__PURE__ */ jsx("option", {
									value: "other",
									children: "Other"
								})
							]
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Working days per month (optional)", /* @__PURE__ */ jsx("input", {
							name: "working_days_per_month",
							type: "number",
							min: "1",
							max: "31",
							step: "0.5"
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Standard hours per day (optional)", /* @__PURE__ */ jsx("input", {
							name: "standard_hours",
							type: "number",
							min: "1",
							max: "24",
							step: "0.25"
						})] })]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Effective from", /* @__PURE__ */ jsx("input", {
						name: "effective_from",
						type: "date",
						defaultValue: dateToday(),
						required: true
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setProfileForm(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : "Save profile"
						})]
					})
				]
			}),
			profiles.length > 0 && /* @__PURE__ */ jsx("section", {
				className: "salary-profile-grid",
				children: profiles.map((profile) => /* @__PURE__ */ jsxs("article", {
					className: "panel salary-profile-card",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "salary-profile-title",
							children: [/* @__PURE__ */ jsx("div", {
								className: "metric-icon gold",
								children: /* @__PURE__ */ jsx(CircleDollarSign, { size: 14 })
							}), /* @__PURE__ */ jsx("span", { children: profile.name })]
						}),
						/* @__PURE__ */ jsxs("strong", { children: [formatMoney(profile.base_amount, profile.currency), /* @__PURE__ */ jsxs("small", { children: [" / ", profile.method === "monthly" ? "month" : "hour"] })] }),
						/* @__PURE__ */ jsxs("div", {
							className: "salary-profile-foot",
							children: [/* @__PURE__ */ jsxs("span", { children: [
								profile.method === "monthly" ? "Fixed monthly" : "Hourly",
								" · ",
								profile.payment_frequency
							] }), /* @__PURE__ */ jsxs("span", { children: [
								"Effective ",
								profile.effective_from,
								profile.effective_to ? ` to ${profile.effective_to}` : ""
							] })]
						})
					]
				}, profile.id))
			}),
			profiles.length > 0 && /* @__PURE__ */ jsx(PayItemsSection, {
				profiles,
				allowances,
				deductions,
				deletingItem,
				onRemove: removeComp
			}),
			compForm && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					saveComp(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsx("h2", { children: "Add configured pay item" }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Item type", /* @__PURE__ */ jsxs("select", {
							name: "kind",
							children: [/* @__PURE__ */ jsx("option", {
								value: "allowance",
								children: "Allowance"
							}), /* @__PURE__ */ jsx("option", {
								value: "deduction",
								children: "Deduction"
							})]
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Salary profile", /* @__PURE__ */ jsx("select", {
							name: "salary_profile_id",
							required: true,
							children: profiles.map((p) => /* @__PURE__ */ jsxs("option", {
								value: p.id,
								children: [
									p.name,
									" · ",
									p.effective_from
								]
							}, p.id))
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Name", /* @__PURE__ */ jsx("input", {
							name: "name",
							required: true,
							maxLength: 100,
							placeholder: "Transport allowance, tax…"
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Amount per pay period", /* @__PURE__ */ jsx("input", {
							name: "amount",
							type: "number",
							min: "0",
							step: "0.01",
							required: true
						})] })]
					}),
					/* @__PURE__ */ jsxs("label", { children: ["Effective from", /* @__PURE__ */ jsx("input", {
						name: "effective_from",
						type: "date",
						defaultValue: dateToday(),
						required: true
					})] }),
					/* @__PURE__ */ jsxs("label", {
						className: "check-field",
						children: [/* @__PURE__ */ jsx("input", {
							name: "is_taxable",
							type: "checkbox"
						}), " Taxable allowance"]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setCompForm(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: busy ? "Saving…" : "Save item"
						})]
					})
				]
			}),
			calcForm && /* @__PURE__ */ jsxs("form", {
				className: "task-form",
				onSubmit: (e) => {
					e.preventDefault();
					generate(e.currentTarget);
				},
				children: [
					/* @__PURE__ */ jsx("h2", { children: "Calculate a salary period" }),
					/* @__PURE__ */ jsxs("label", { children: ["Salary profile", /* @__PURE__ */ jsx("select", {
						name: "salary_profile_id",
						required: true,
						children: profiles.map((p) => /* @__PURE__ */ jsxs("option", {
							value: p.id,
							children: [
								p.name,
								" · ",
								p.method,
								" · ",
								p.effective_from
							]
						}, p.id))
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-row",
						children: [/* @__PURE__ */ jsxs("label", { children: ["Period start", /* @__PURE__ */ jsx("input", {
							name: "period_start",
							type: "date",
							required: true
						})] }), /* @__PURE__ */ jsxs("label", { children: ["Period end", /* @__PURE__ */ jsx("input", {
							name: "period_end",
							type: "date",
							required: true
						})] })]
					}),
					profiles.some((p) => p.method === "hourly") && /* @__PURE__ */ jsxs("label", { children: [
						"Salary-calculated hours (hourly profile only)",
						/* @__PURE__ */ jsx("input", {
							name: "salary_hours",
							type: "number",
							min: "0",
							max: "744",
							step: "0.01",
							placeholder: "Enter hours for this pay period"
						}),
						/* @__PURE__ */ jsx("span", {
							className: "form-help",
							children: "This value is separate from attendance hours and task-tracked time."
						})
					] }),
					/* @__PURE__ */ jsxs("div", {
						className: "task-form-actions",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "secondary-button",
							onClick: () => setCalcForm(false),
							children: "Cancel"
						}), /* @__PURE__ */ jsx("button", {
							className: "primary-button",
							disabled: busy,
							children: busy ? "Calculating…" : "Calculate and save"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "panel salary-records",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "panel-header",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "panel-title",
						children: [/* @__PURE__ */ jsx(Wallet, {
							size: 14,
							className: "panel-title-icon"
						}), " Salary records"]
					}), /* @__PURE__ */ jsxs("span", {
						className: "history-count",
						children: [records.length, " periods"]
					})]
				}), records.length ? records.map((record) => {
					const received = record.salary_payments.filter((p) => p.status === "confirmed").reduce((s, p) => s + Number(p.amount), 0);
					const outstanding = Math.max(0, Number(record.net_amount) - received);
					return /* @__PURE__ */ jsxs("article", {
						className: "salary-record",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "salary-record-head",
								children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("strong", { children: [
									record.period_start,
									" – ",
									record.period_end
								] }), /* @__PURE__ */ jsx("span", {
									className: `task-status ${record.status === "finalized" ? "done" : ""}`,
									children: record.status
								})] }), /* @__PURE__ */ jsxs("div", {
									className: "salary-record-net",
									children: [/* @__PURE__ */ jsx("small", { children: "NET PAY" }), /* @__PURE__ */ jsx("strong", { children: formatMoney(record.net_amount, record.currency) })]
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "salary-breakdown",
								children: [
									/* @__PURE__ */ jsxs("span", { children: ["Basic ", /* @__PURE__ */ jsx("b", { children: formatMoney(record.basic_amount, record.currency) })] }),
									/* @__PURE__ */ jsxs("span", { children: ["Allowances ", /* @__PURE__ */ jsx("b", { children: formatMoney(record.allowances_amount, record.currency) })] }),
									/* @__PURE__ */ jsxs("span", { children: ["Overtime ", /* @__PURE__ */ jsx("b", { children: formatMoney(record.overtime_amount, record.currency) })] }),
									/* @__PURE__ */ jsxs("span", { children: ["Deductions ", /* @__PURE__ */ jsxs("b", { children: ["−", formatMoney(record.deductions_amount, record.currency)] })] }),
									/* @__PURE__ */ jsxs("span", { children: ["Gross ", /* @__PURE__ */ jsx("b", { children: formatMoney(record.gross_amount, record.currency) })] })
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "salary-record-foot",
								children: [
									/* @__PURE__ */ jsxs("span", { children: ["Confirmed received ", /* @__PURE__ */ jsx("b", { children: formatMoney(received, record.currency) })] }),
									/* @__PURE__ */ jsxs("span", { children: ["Outstanding ", /* @__PURE__ */ jsx("b", { children: formatMoney(outstanding, record.currency) })] }),
									record.status !== "finalized" && /* @__PURE__ */ jsx("button", {
										className: "panel-action",
										onClick: () => void finalize(record),
										children: "Finalize calculation"
									}),
									/* @__PURE__ */ jsxs("button", {
										className: "secondary-button payment-add",
										onClick: () => setPaymentFor(paymentFor === record.id ? null : record.id),
										children: [/* @__PURE__ */ jsx(Plus, { size: 11 }), "Record payment"]
									})
								]
							}),
							paymentFor === record.id && /* @__PURE__ */ jsxs("form", {
								className: "payment-form",
								onSubmit: (e) => {
									e.preventDefault();
									payment(e.currentTarget, record.id);
								},
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "task-form-row",
										children: [/* @__PURE__ */ jsxs("label", { children: ["Amount received", /* @__PURE__ */ jsx("input", {
											name: "amount",
											type: "number",
											min: "0.01",
											step: "0.01",
											required: true
										})] }), /* @__PURE__ */ jsxs("label", { children: ["Payment date", /* @__PURE__ */ jsx("input", {
											name: "paid_at",
											type: "date",
											defaultValue: dateToday()
										})] })]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "task-form-row",
										children: [/* @__PURE__ */ jsxs("label", { children: ["Reference", /* @__PURE__ */ jsx("input", {
											name: "reference",
											maxLength: 120
										})] }), /* @__PURE__ */ jsxs("label", { children: ["Notes", /* @__PURE__ */ jsx("input", {
											name: "notes",
											maxLength: 500
										})] })]
									}),
									/* @__PURE__ */ jsx("div", {
										className: "task-form-actions",
										children: /* @__PURE__ */ jsx("button", {
											type: "submit",
											className: "primary-button",
											disabled: busy,
											children: busy ? "Saving…" : "Save as unverified"
										})
									})
								]
							}),
							record.salary_payments.map((p) => /* @__PURE__ */ jsxs("div", {
								className: "payment-row",
								children: [/* @__PURE__ */ jsxs("span", { children: [
									p.paid_at?.slice(0, 10) ?? "Date not set",
									" · ",
									formatMoney(p.amount, record.currency),
									" ",
									p.reference && `· ${p.reference}`
								] }), /* @__PURE__ */ jsxs("select", {
									"aria-label": "Verify payment",
									className: `leave-status ${p.status === "confirmed" ? "approved" : ""}`,
									value: p.status,
									onChange: (e) => void paymentStatus(record, p, e.target.value),
									children: [
										/* @__PURE__ */ jsx("option", {
											value: "pending_verification",
											children: "Unverified"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "confirmed",
											children: "Confirmed"
										}),
										/* @__PURE__ */ jsx("option", {
											value: "rejected",
											children: "Rejected"
										})
									]
								})]
							}, p.id))
						]
					}, record.id);
				}) : /* @__PURE__ */ jsxs("div", {
					className: "schedule-empty",
					children: [
						/* @__PURE__ */ jsx(CircleDollarSign, { size: 19 }),
						/* @__PURE__ */ jsx("strong", { children: "No salary calculations yet" }),
						/* @__PURE__ */ jsx("span", { children: "Configure a profile, then calculate a pay period." })
					]
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "salary-caveat",
				children: "Salary figures use only the configured profile, allowances, deductions, and (for hourly pay) hours you enter. Unpaid leave, tax, and overtime policies are not assumed."
			})
		]
	});
}
function PayItemsSection({ profiles, allowances, deductions, deletingItem, onRemove }) {
	const total = allowances.length + deductions.length;
	return /* @__PURE__ */ jsxs("section", {
		className: "panel salary-configured-items",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "panel-header",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "panel-title",
				children: [/* @__PURE__ */ jsx(CircleDollarSign, {
					size: 14,
					className: "panel-title-icon"
				}), "Configured allowances & deductions"]
			}), /* @__PURE__ */ jsxs("span", {
				className: "history-count",
				children: [
					total,
					" ",
					total === 1 ? "item" : "items"
				]
			})]
		}), total === 0 ? /* @__PURE__ */ jsx("div", {
			className: "salary-items-empty",
			children: "No configured allowances or deductions yet. Add one above and it will appear here."
		}) : /* @__PURE__ */ jsxs("div", {
			className: "salary-items-list",
			children: [allowances.map((item) => {
				const profile = profiles.find((p) => p.id === item.salary_profile_id);
				return /* @__PURE__ */ jsxs("article", {
					className: "salary-configured-item",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "salary-configured-copy",
							children: [/* @__PURE__ */ jsx("strong", { children: item.name }), /* @__PURE__ */ jsxs("span", { children: [
								"Allowance · ",
								profile?.name ?? "Salary profile",
								" · ",
								item.is_taxable ? "Taxable" : "Not marked taxable"
							] })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "salary-configured-value",
							children: [/* @__PURE__ */ jsx("strong", { children: formatMoney(Number(item.amount), profile?.currency ?? "LKR") }), /* @__PURE__ */ jsx("span", { children: item.frequency ?? "monthly" })]
						}),
						/* @__PURE__ */ jsxs("small", { children: [
							"Effective ",
							item.effective_from,
							item.effective_to ? ` to ${item.effective_to}` : " · ongoing"
						] }),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "salary-item-remove",
							"aria-label": `Remove allowance ${item.name}`,
							title: "Remove allowance",
							disabled: deletingItem === item.id,
							onClick: () => onRemove(item.id, "allowance"),
							children: /* @__PURE__ */ jsx(Trash2, { size: 13 })
						})
					]
				}, `allowance-${item.id}`);
			}), deductions.map((item) => {
				const profile = profiles.find((p) => p.id === item.salary_profile_id);
				return /* @__PURE__ */ jsxs("article", {
					className: "salary-configured-item",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "salary-configured-copy",
							children: [/* @__PURE__ */ jsx("strong", { children: item.name }), /* @__PURE__ */ jsxs("span", { children: [
								"Deduction · ",
								profile?.name ?? "Salary profile",
								" · ",
								item.method ?? "fixed"
							] })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "salary-configured-value",
							children: [/* @__PURE__ */ jsx("strong", { children: formatMoney(Number(item.amount), profile?.currency ?? "LKR") }), /* @__PURE__ */ jsx("span", { children: "per pay period" })]
						}),
						/* @__PURE__ */ jsxs("small", { children: [
							"Effective ",
							item.effective_from,
							item.effective_to ? ` to ${item.effective_to}` : " · ongoing"
						] }),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "salary-item-remove",
							"aria-label": `Remove deduction ${item.name}`,
							title: "Remove deduction",
							disabled: deletingItem === item.id,
							onClick: () => onRemove(item.id, "deduction"),
							children: /* @__PURE__ */ jsx(Trash2, { size: 13 })
						})
					]
				}, `deduction-${item.id}`);
			})]
		})]
	});
}
// src/pages/salary.astro
var salary_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Salary,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Salary = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Salary;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	let profiles = [];
	let allowances = [];
	let deductions = [];
	let records = [];
	let enabled = false;
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (!user) return Astro.redirect("/login");
		enabled = true;
		const [p, a, d, r] = await Promise.all([
			supabase.from("salary_profiles").select("id,name,method,payment_frequency,currency,base_amount,working_days_per_month,standard_hours,effective_from,effective_to,settings").eq("user_id", user.id).order("effective_from", { ascending: false }),
			supabase.from("salary_allowances").select("id,salary_profile_id,name,amount,frequency,is_taxable,effective_from,effective_to").eq("user_id", user.id).order("effective_from", { ascending: false }),
			supabase.from("salary_deductions").select("id,salary_profile_id,name,amount,method,effective_from,effective_to").eq("user_id", user.id).order("effective_from", { ascending: false }),
			supabase.from("salary_records").select("id,salary_profile_id,period_start,period_end,currency,basic_amount,allowances_amount,overtime_amount,deductions_amount,gross_amount,net_amount,calculation_snapshot,status,finalized_at,salary_payments(id,salary_record_id,amount,paid_at,status,reference,notes)").eq("user_id", user.id).order("period_start", { ascending: false }).limit(100)
		]);
		profiles = p.data ?? [];
		allowances = a.data ?? [];
		deductions = d.data ?? [];
		records = (r.data ?? []).map((row) => ({
			...row,
			salary_payments: row.salary_payments ?? []
		}));
	}
	return renderTemplate`${renderComponent($$result, "AppLayout", $$AppLayout, {
		"title": "Salary · FTracking",
		"section": "Salary & payments"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "SalaryPanel", SalaryPanel, {
		"client:load": true,
		"profiles": profiles,
		"allowances": allowances,
		"deductions": deductions,
		"records": records,
		"enabled": enabled,
		"client:component-hydration": "load",
		"client:component-path": "@/components/SalaryPanel",
		"client:component-export": "default"
	})}` })}`;
}, "D:/Github-Projects/FTracking/src/pages/salary.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/salary.astro";
var $$url = "/salary";
// \0virtual:astro:page:src/pages/salary@_@astro
var page = () => salary_exports;
export { page };
