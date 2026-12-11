import type {APIRoute} from 'astro';
import {createSupabaseServerClient} from '@/lib/supabase';
import {decryptGoogleTokens,googleConfig} from '@/lib/google-calendar';
export const POST:APIRoute=async({cookies,request})=>{
 const supabase=createSupabaseServerClient(cookies,request);if(!supabase)return Response.json({error:'Supabase is not configured.'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return Response.json({error:'Sign in to disconnect Calendar.'},{status:401});
 const {data:integration}=await supabase.from('calendar_integrations').select('id,settings').eq('user_id',user.id).eq('provider','google').maybeSingle();if(!integration)return Response.json({error:'No connected Calendar account was found.'},{status:404});
 try{if(typeof integration.settings?.credentials==='string'){const tokens=decryptGoogleTokens(integration.settings.credentials,googleConfig().key);if(tokens.refresh_token)await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(tokens.refresh_token)}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'}});}}catch{}
 const {data,error}=await supabase.from('calendar_integrations').update({status:'disconnected',settings:{credentials:null}}).eq('id',integration.id).eq('user_id',user.id).select('id').maybeSingle();if(error)return Response.json({error:'Unable to disconnect Calendar.'},{status:400});if(!data)return Response.json({error:'Calendar connection was not found.'},{status:404});return Response.json({ok:true});
};
