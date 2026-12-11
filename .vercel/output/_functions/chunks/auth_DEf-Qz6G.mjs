import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/pages/api/auth.ts
var auth_exports = /* @__PURE__ */ __exportAll({
	DELETE: () => DELETE,
	POST: () => POST
});
var POST = async ({ request, cookies, redirect }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return redirect("/login?error=Authentication+is+not+configured");
	const form = await request.formData();
	if (form.get("action") === "sign-out") {
		await supabase.auth.signOut({ scope: "local" });
		return redirect("/login");
	}
	if (form.get("action") === "sign-out-local") {
		await supabase.auth.signOut({ scope: "local" });
		return redirect("/login");
	}
	const email = String(form.get("email") ?? "");
	const password = String(form.get("password") ?? "");
	const { error } = await supabase.auth.signInWithPassword({
		email,
		password
	});
	if (error) return redirect("/login?error=invalid-login");
	return redirect("/");
};
var DELETE = async ({ cookies, request, redirect }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (supabase) await supabase.auth.signOut({ scope: "local" });
	return redirect("/login");
};
// \0virtual:astro:page:src/pages/api/auth@_@ts
var page = () => auth_exports;
export { page };
