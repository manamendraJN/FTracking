import type {APIRoute} from 'astro';
import {createSupabaseServerClient} from '@/lib/supabase';

export const GET:APIRoute=async({cookies,request,redirect})=>{
 const supabase=createSupabaseServerClient(cookies,request);
 if(!supabase)return redirect('/login?error=auth-not-configured');
 // Use the configured public site origin in production instead of trusting Host.
 const redirectTo=new URL('/api/auth/callback',import.meta.env.SITE||request.url).toString();
 const {data,error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo}});
 if(error||!data.url)return redirect('/login?error=google-signin-failed');
 return redirect(data.url);
};
