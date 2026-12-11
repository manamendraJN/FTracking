import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/pages/api/settings.ts
var settings_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var allowedNotifications = [
	"schedule_reminders",
	"task_deadlines",
	"attendance_reminders",
	"leave_updates",
	"salary_reminders",
	"calendar_errors"
];
var POST = async ({ request, cookies }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in to change settings." }, { status: 401 });
	const body = await request.json().catch(() => ({}));
	if (body.action === "profile") {
		const timezone = typeof body.timezone === "string" ? body.timezone : "Asia/Colombo";
		try {
			new Intl.DateTimeFormat("en", { timeZone: timezone });
		} catch {
			return Response.json({ error: "Enter a supported IANA timezone." }, { status: 400 });
		}
		const currency = typeof body.currency === "string" && /^[A-Z]{3}$/.test(body.currency) ? body.currency : null;
		if (!currency) return Response.json({ error: "Currency must be a 3-letter ISO code." }, { status: 400 });
		const { data, error } = await supabase.from("profiles").update({
			timezone,
			currency,
			display_name: typeof body.display_name === "string" ? body.display_name.trim().slice(0, 100) : null
		}).eq("id", user.id).select("id,display_name,timezone,currency").single();
		if (error) return Response.json({ error: "Unable to save profile preferences." }, { status: 400 });
		return Response.json({ profile: data });
	}
	if (body.action === "notifications") {
		const enabled = Array.isArray(body.enabled) ? body.enabled.filter((x) => typeof x === "string" && allowedNotifications.includes(x)) : [];
		const { data: current } = await supabase.from("user_settings").select("preferences").eq("user_id", user.id).maybeSingle();
		const preferences = {
			...current?.preferences ?? {},
			notifications: Object.fromEntries(allowedNotifications.map((name) => [name, enabled.includes(name)]))
		};
		const { error } = await supabase.from("user_settings").upsert({
			user_id: user.id,
			preferences
		});
		if (error) return Response.json({ error: "Unable to save notification settings." }, { status: 400 });
		return Response.json({ preferences });
	}
	if (body.action === "category") {
		const name = typeof body.name === "string" ? body.name.trim() : "";
		if (!name || name.length > 100) return Response.json({ error: "Enter a category name up to 100 characters." }, { status: 400 });
		if (typeof body.id === "string") {
			const values = {
				name,
				color: typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color) ? body.color : "#4b8a68",
				is_active: body.is_active !== false
			};
			const { data, error } = await supabase.from("work_categories").update(values).eq("id", body.id).eq("user_id", user.id).select("id,name,description,color,is_active").maybeSingle();
			if (error) return Response.json({ error: "Unable to update work category." }, { status: 400 });
			if (!data) return Response.json({ error: "Category was not found." }, { status: 404 });
			return Response.json({ category: data });
		}
		const { data, error } = await supabase.from("work_categories").insert({
			user_id: user.id,
			name,
			color: typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color) ? body.color : "#4b8a68",
			description: typeof body.description === "string" ? body.description.trim().slice(0, 300) || null : null
		}).select("id,name,description,color,is_active").single();
		if (error) return Response.json({ error: "Unable to create category. Names must be unique." }, { status: 400 });
		return Response.json({ category: data }, { status: 201 });
	}
	return Response.json({ error: "Unsupported settings action." }, { status: 400 });
};
// \0virtual:astro:page:src/pages/api/settings@_@ts
var page = () => settings_exports;
export { page };
