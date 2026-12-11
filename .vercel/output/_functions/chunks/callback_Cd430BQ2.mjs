import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/pages/api/auth/callback.ts
var callback_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
var GET = async ({ cookies, request, url, redirect }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return redirect("/login?error=auth-not-configured");
	if (url.searchParams.has("error")) return redirect("/login?error=google-signin-failed");
	const code = url.searchParams.get("code");
	if (!code) return redirect("/login?error=google-signin-failed");
	const { error } = await supabase.auth.exchangeCodeForSession(code);
	if (error) return redirect("/login?error=google-signin-failed");
	return redirect("/");
};
// \0virtual:astro:page:src/pages/api/auth/callback@_@ts
var page = () => callback_exports;
export { page };
