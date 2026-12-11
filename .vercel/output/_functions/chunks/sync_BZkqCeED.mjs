import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
import { a as usableAccessToken, n as encryptGoogleTokens, r as googleConfig, t as decryptGoogleTokens } from "./google-calendar_CZ0BZTut.mjs";
// src/pages/api/google/sync.ts
var sync_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var toDateTime = (value) => value?.dateTime ?? (value?.date ? `${value.date}T00:00:00+05:30` : null);
var POST = async ({ cookies, request }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
	const { data: { user } } = await supabase.auth.getUser();
	if (!user) return Response.json({ error: "Sign in before syncing Calendar." }, { status: 401 });
	try {
		const config = googleConfig();
		const { data: integration } = await supabase.from("calendar_integrations").select("id,calendar_id,settings,status").eq("user_id", user.id).eq("provider", "google").eq("status", "connected").maybeSingle();
		if (!integration || typeof integration.settings?.credentials !== "string") return Response.json({ error: "Connect Google Calendar first." }, { status: 409 });
		const storedTokens = decryptGoogleTokens(integration.settings.credentials, config.key);
		let tokens = await usableAccessToken(storedTokens, config);
		const persistTokens = async () => {
			const { error } = await supabase.from("calendar_integrations").update({ settings: {
				...integration.settings,
				credentials: encryptGoogleTokens(tokens, config.key)
			} }).eq("id", integration.id).eq("user_id", user.id);
			if (error) throw new Error("Unable to save refreshed calendar credentials.");
		};
		if (tokens.access_token !== storedTokens.access_token) await persistTokens();
		const api = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(integration.calendar_id ?? "primary")}/events`;
		const requestGoogle = async (path, method = "GET", body) => {
			const r = await fetch(`${api}${path}`, {
				method,
				headers: {
					Authorization: `Bearer ${tokens.access_token}`,
					...body ? { "Content-Type": "application/json" } : {}
				},
				body: body ? JSON.stringify(body) : void 0
			});
			if (!r.ok) {
				const e = await r.text();
				throw new Error(`Google Calendar returned ${r.status}: ${e.slice(0, 250)}`);
			}
			return r.status === 204 ? null : r.json();
		};
		const now = /* @__PURE__ */ new Date();
		const from = (/* @__PURE__ */ new Date(now.getTime() - 2592e6)).toISOString();
		const to = new Date(now.getTime() + 7776e6).toISOString();
		const [schedules, existing] = await Promise.all([supabase.from("work_schedules").select("id,title,description,starts_at,ends_at,status,category_id").eq("user_id", user.id).gte("starts_at", from).lt("starts_at", to).order("starts_at").limit(1e3), supabase.from("calendar_events").select("id,schedule_id,external_event_id").eq("user_id", user.id).eq("integration_id", integration.id).eq("source", "internal").not("schedule_id", "is", null)]);
		if (schedules.error || existing.error) throw new Error("Unable to read schedules for sync.");
		const mapped = new Map((existing.data ?? []).filter((x) => x.schedule_id).map((x) => [x.schedule_id, x]));
		let written = 0;
		let errors = 0;
		for (const schedule of schedules.data ?? []) {
			const local = mapped.get(schedule.id);
			try {
				let externalId = local?.external_event_id ?? null;
				if (schedule.status === "cancelled") {
					if (externalId) try {
						await requestGoogle(`/${encodeURIComponent(externalId)}`, "DELETE");
					} catch (e) {
						if (!(e instanceof Error && e.message.includes("returned 404"))) throw e;
					}
					if (local) await supabase.from("calendar_events").update({
						sync_status: "cancelled",
						sync_error: null,
						updated_at: (/* @__PURE__ */ new Date()).toISOString()
					}).eq("id", local.id).eq("user_id", user.id);
					continue;
				}
				const event = {
					summary: schedule.title,
					description: schedule.description ?? void 0,
					start: {
						dateTime: schedule.starts_at,
						timeZone: "Asia/Colombo"
					},
					end: {
						dateTime: schedule.ends_at,
						timeZone: "Asia/Colombo"
					}
				};
				externalId = (await requestGoogle(externalId ? `/${encodeURIComponent(externalId)}` : "", externalId ? "PUT" : "POST", event)).id;
				const payload = {
					user_id: user.id,
					integration_id: integration.id,
					schedule_id: schedule.id,
					external_event_id: externalId,
					source: "internal",
					title: schedule.title,
					description: schedule.description,
					starts_at: schedule.starts_at,
					ends_at: schedule.ends_at,
					sync_status: "synced",
					sync_error: null,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				const { error } = await supabase.from("calendar_events").upsert(payload, { onConflict: "user_id,integration_id,schedule_id" });
				if (error) throw new Error("Could not save synced event state.");
				written++;
			} catch (e) {
				errors++;
				const message = e instanceof Error ? e.message : "Calendar sync failed.";
				const values = {
					user_id: user.id,
					integration_id: integration.id,
					schedule_id: schedule.id,
					external_event_id: local?.external_event_id ?? null,
					source: "internal",
					title: schedule.title,
					description: schedule.description,
					starts_at: schedule.starts_at,
					ends_at: schedule.ends_at,
					sync_status: "error",
					sync_error: message.slice(0, 500),
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				if (local) await supabase.from("calendar_events").update(values).eq("id", local.id).eq("user_id", user.id);
				else await supabase.from("calendar_events").upsert(values, { onConflict: "user_id,integration_id,schedule_id" });
			}
		}
		const imported = await requestGoogle(`?timeMin=${encodeURIComponent(from)}&timeMax=${encodeURIComponent(to)}&singleEvents=true&showDeleted=false&maxResults=2500`);
		const known = new Set((await supabase.from("calendar_events").select("external_event_id").eq("user_id", user.id).eq("integration_id", integration.id).not("external_event_id", "is", null)).data?.map((x) => x.external_event_id) ?? []);
		let importedCount = 0;
		for (const event of imported.items ?? []) {
			if (!event.id || known.has(event.id) || event.status === "cancelled") continue;
			const starts = toDateTime(event.start), ends = toDateTime(event.end);
			if (!starts || !ends) continue;
			const { error } = await supabase.from("calendar_events").upsert({
				user_id: user.id,
				integration_id: integration.id,
				external_event_id: event.id,
				source: "google",
				title: event.summary ?? "(Untitled event)",
				description: event.description ?? null,
				starts_at: new Date(starts).toISOString(),
				ends_at: new Date(ends).toISOString(),
				sync_status: "imported",
				sync_error: null,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}, { onConflict: "user_id,integration_id,external_event_id" });
			if (!error) importedCount++;
		}
		if (errors) {
			const { data: settings } = await supabase.from("user_settings").select("preferences").eq("user_id", user.id).maybeSingle();
			if (settings?.preferences?.notifications?.calendar_errors !== false) await supabase.from("notifications").insert({
				user_id: user.id,
				kind: "calendar_error",
				title: "Google Calendar sync had errors",
				body: `${errors} FTracking schedule${errors === 1 ? "" : "s"} could not be synced. Check Settings for the sync result.`
			});
		}
		const lastSyncedAt = (/* @__PURE__ */ new Date()).toISOString();
		const { error: updateError } = await supabase.from("calendar_integrations").update({
			last_synced_at: lastSyncedAt,
			status: "connected"
		}).eq("id", integration.id).eq("user_id", user.id);
		if (updateError) throw new Error("Could not save calendar sync status.");
		return Response.json({
			ok: true,
			written,
			imported: importedCount,
			errors,
			last_synced_at: lastSyncedAt
		});
	} catch (e) {
		const message = e instanceof Error ? e.message : "Calendar sync failed.";
		try {
			const { data: settings } = await supabase.from("user_settings").select("preferences").eq("user_id", user.id).maybeSingle();
			if (settings?.preferences?.notifications?.calendar_errors !== false) await supabase.from("notifications").insert({
				user_id: user.id,
				kind: "calendar_error",
				title: "Google Calendar sync failed",
				body: message.slice(0, 500)
			});
		} catch {}
		return Response.json({ error: message }, { status: 502 });
	}
};
// \0virtual:astro:page:src/pages/api/google/sync@_@ts
var page = () => sync_exports;
export { page };
