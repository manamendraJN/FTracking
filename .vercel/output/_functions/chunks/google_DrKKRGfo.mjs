import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/pages/api/auth/google.ts
var google_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
var GET = async ({ cookies, request, redirect }) => {
	const supabase = createSupabaseServerClient(cookies, request);
	if (!supabase) return redirect("/login?error=auth-not-configured");
	const redirectTo = new URL("/api/auth/callback", "http://localhost:4321").toString();
	const { data, error } = await supabase.auth.signInWithOAuth({
		provider: "google",
		options: { redirectTo }
	});
	if (error || !data.url) return redirect("/login?error=google-signin-failed");
	return redirect(data.url);
};
// \0virtual:astro:page:src/pages/api/auth/google@_@ts
var page = () => google_exports;
export { page };
