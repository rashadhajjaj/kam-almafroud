import { createClient, SupabaseClient } from '@supabase/supabase-js';
let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error('إعدادات Supabase غير موجودة. أضف متغيرات البيئة.');
    client = createClient(url, key, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  }
  return client;
}
export type Offer = {id:string;supplier_id:string;product_name:string;category:string;description:string|null;price:number;delivery_fee:number;city:string;valid_from:string;valid_until:string;is_available:boolean;contact_url:string;created_at:string;suppliers:{business_name:string;verified:boolean}|null};
export const categories=['مواد البناء','السيارات','الأجهزة والإلكترونيات','المنزل والأثاث','الصيانة والخدمات','المناسبات','أخرى'];
export const sar=(v:number)=>new Intl.NumberFormat('ar-SA',{style:'currency',currency:'SAR',maximumFractionDigits:2}).format(v);
export function validContactUrl(url:string){try{const u=new URL(url);return u.protocol==='https:'&&Boolean(u.hostname)&&!['localhost','127.0.0.1'].includes(u.hostname)}catch{return false}}
