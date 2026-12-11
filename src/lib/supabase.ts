import { createServerClient } from '@supabase/ssr';
import type { CookieOptions } from '@supabase/ssr';
import type { AstroCookies } from 'astro';

export function createSupabaseServerClient(cookies: AstroCookies, request: Request) {
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  return createServerClient(url, key, {
    auth: { flowType: 'pkce' },
    cookieOptions: {
      path: '/',
      sameSite: 'lax',
      httpOnly: true,
      secure: new URL(request.url).protocol === 'https:',
    },
    cookies: {
      getAll: () => (request.headers.get('cookie') ?? '').split(';').flatMap((part) => {
        const separator = part.indexOf('=');
        if (separator < 0) return [];
        const name = part.slice(0, separator).trim();
        const raw = part.slice(separator + 1).trim();
        try { return [{ name, value: decodeURIComponent(raw) }]; }
        catch { return [{ name, value: raw }]; }
      }),
      setAll: (values: { name: string; value: string; options?: CookieOptions }[]) => values.forEach(({ name, value, options }) => cookies.set(name, value, options)),
    },
  });
}
