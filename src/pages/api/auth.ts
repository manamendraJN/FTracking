import type { APIRoute } from 'astro';
import { createSupabaseServerClient } from '@/lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const supabase = createSupabaseServerClient(cookies, request);
  if (!supabase) return redirect('/login?error=Authentication+is+not+configured');
  const form = await request.formData();
  if (form.get('action') === 'sign-out') {
    await supabase.auth.signOut({scope:'local'});
    return redirect('/login');
  }
  if (form.get('action') === 'sign-out-local') {
    await supabase.auth.signOut({scope:'local'});
    return redirect('/login');
  }
  const email = String(form.get('email') ?? '');
  const password = String(form.get('password') ?? '');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return redirect('/login?error=invalid-login');
  return redirect('/');
};

export const DELETE: APIRoute = async ({ cookies, request, redirect }) => {
  const supabase = createSupabaseServerClient(cookies, request);
  if (supabase) await supabase.auth.signOut({scope:'local'});
  return redirect('/login');
};
