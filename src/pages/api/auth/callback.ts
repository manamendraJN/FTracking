import type {APIRoute} from 'astro';
import {createSupabaseServerClient} from '@/lib/supabase';

export const GET:APIRoute=async({cookies,request,url,redirect})=>{
 const supabase=createSupabaseServerClient(cookies,request);
 if(!supabase)return redirect('/login?error=auth-not-configured');
 if(url.searchParams.has('error'))return redirect('/login?error=google-signin-failed');
 const code=url.searchParams.get('code');
 if(!code)return redirect('/login?error=google-signin-failed');
 const {error}=await supabase.auth.exchangeCodeForSession(code);
 if(error)return redirect('/login?error=google-signin-failed');
 return redirect('/');
};
