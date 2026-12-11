import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { O as renderTemplate, k as renderHead } from "./sequence_CR7qIomR.mjs";
import { t as createAstro } from "./compiler_Bmc8Ru9g.mjs";
import { n as createComponent, t as renderScript } from "./global_BQ9xetar.mjs";
import { t as createSupabaseServerClient } from "./supabase_DjIc6HGh.mjs";
// src/pages/login.astro
var login_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Login,
	file: () => $$file,
	url: () => $$url
});
createAstro("http://localhost:4321");
var $$Login = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Login;
	const supabase = createSupabaseServerClient(Astro.cookies, Astro.request);
	if (supabase) {
		const { data: { user } } = await supabase.auth.getUser();
		if (user) return Astro.redirect("/");
	}
	const error = {
		"auth-not-configured": "Authentication is not configured for this installation.",
		"invalid-login": "Email or password was not accepted.",
		"google-signin-failed": "Google sign-in was canceled or failed. Check that Google is enabled in Supabase Auth.",
		"session-expired": "You were signed out after 30 minutes without activity. Sign in again to continue."
	}[Astro.url.searchParams.get("error") ?? ""];
	return renderTemplate`<html lang="en" data-astro-cid-sjqh5bze><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Sign in · FTracking</title>${renderHead($$result)}</head><body data-astro-cid-sjqh5bze><main class="login-wrap" data-astro-cid-sjqh5bze><a class="brand" href="/" data-astro-cid-sjqh5bze><span class="brand-mark" data-astro-cid-sjqh5bze>f</span><span data-astro-cid-sjqh5bze>ftracking<span class="brand-dot" data-astro-cid-sjqh5bze>.</span></span></a><form class="login-card" method="post" action="/api/auth" data-astro-cid-sjqh5bze><div class="eyebrow" data-astro-cid-sjqh5bze><span class="eyebrow-dot" data-astro-cid-sjqh5bze></span>PERSONAL WORKSPACE</div><h1 data-astro-cid-sjqh5bze>Welcome back</h1><p data-astro-cid-sjqh5bze>Sign in to see your work and financial records.</p>${error && renderTemplate`<div class="login-error" role="alert" data-astro-cid-sjqh5bze>${error}</div>`}<label data-astro-cid-sjqh5bze>Email address<input type="email" name="email" autocomplete="email" required data-astro-cid-sjqh5bze></label><label data-astro-cid-sjqh5bze>Password<input type="password" name="password" autocomplete="current-password" required data-astro-cid-sjqh5bze></label><button class="primary-button" type="submit" data-astro-cid-sjqh5bze>Sign in with email</button><div class="login-divider" data-astro-cid-sjqh5bze><span data-astro-cid-sjqh5bze>or</span></div><a class="google-signin-button" href="/api/auth/google" data-astro-cid-sjqh5bze><span class="google-g" aria-hidden="true" data-astro-cid-sjqh5bze>G</span>Continue with Google</a><p class="google-signin-note" data-astro-cid-sjqh5bze>Google sign-in must be enabled for this app by its administrator. Calendar access is connected separately.</p></form><p class="login-note" data-astro-cid-sjqh5bze>Authentication is securely handled by Supabase.</p></main>${renderScript($$result, "D:/Github-Projects/FTracking/src/pages/login.astro?astro&type=script&index=0&lang.ts")}</body></html>`;
}, "D:/Github-Projects/FTracking/src/pages/login.astro", void 0);
var $$file = "D:/Github-Projects/FTracking/src/pages/login.astro";
var $$url = "/login";
// \0virtual:astro:page:src/pages/login@_@astro
var page = () => login_exports;
export { page };
