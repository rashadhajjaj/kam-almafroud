'use client';

import {useState} from 'react';
import Link from 'next/link';
import {supabase} from '@/lib/supabase';

export default function ForgotPassword(){

 const [email,setEmail]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');

 async function submit(e:React.FormEvent){

   e.preventDefault();
   setBusy(true);
   setMessage('');
   setError('');

   try{
     const {error}=await supabase().auth.resetPasswordForEmail(
       email.trim(),
       {
         redirectTo:'https://kam-almafroud.vercel.app/reset-password'
       }
     );

     if(error)throw error;

     setMessage('إذا كان البريد مسجلاً لدينا، سيصلك رابط استعادة كلمة المرور. تحقق من بريدك ومجلد الرسائل غير المرغوب فيها.');

   }catch{
     setError('تعذر إرسال الطلب. حاول مرة أخرى لاحقاً.');
   }finally{
     setBusy(false);
   }
 }

 return (
 <main className="wrap" style={{maxWidth:540,paddingTop:40}}>

 <div className="card">

 <h1>نسيت كلمة المرور؟</h1>

 <p className="muted">
 أدخل بريدك الإلكتروني لاستعادة حسابك.
 </p>

 <form onSubmit={submit}>

 <label className="field">

 <span>البريد الإلكتروني</span>

 <input className="input" type="email"
 required dir="ltr" autoComplete="email"
 value={email}
 onChange={e=>setEmail(e.target.value)}/>

 </label>

 <button className="btn gold" disabled={busy}>
 {busy?'جارٍ الإرسال...':'إرسال رابط الاستعادة'}
 </button>

 </form>

 {message&&<p className="ok" role="status">{message}</p>}

 {error&&<p className="error" role="alert">{error}</p>}

 <div className="row" style={{marginTop:20}}>

 <Link className="btn ghost" href="/user/login">
 دخول المستخدم
 </Link>

 <Link className="btn ghost" href="/login">
 دخول المورد
 </Link>

 </div>

 </div>
 </main>
 );
}
