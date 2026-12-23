'use client';

import {useState} from 'react';
import Link from 'next/link';
import {supabase} from '@/lib/supabase';

export default function ForgotPassword(){

 const [email,setEmail]=useState('');
 const [pendingEmail,setPendingEmail]=useState('');
 const [otp,setOtp]=useState('');
 const [password,setPassword]=useState('');
 const [confirmPassword,setConfirmPassword]=useState('');
 const [verifiedId,setVerifiedId]=useState('');
 const [step,setStep]=useState<'email'|'otp'|'password'|'done'>('email');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');

 async function send(address:string){

   setBusy(true);
   setMessage('');
   setError('');

   try{

     const {error}=await supabase().auth.resetPasswordForEmail(
       address.trim(),
       {
         redirectTo:'https://kam-almafroud.vercel.app/reset-password'
       }
     );

     if(error)throw error;

     setPendingEmail(address.trim());
     setOtp('');
     setStep('otp');

     setMessage('إذا كان البريد مسجلاً، سيصلك رمز التحقق.');

   }catch{
     setError('تعذر إرسال الطلب. انتظر قليلاً وحاول مرة أخرى.');
   }finally{
     setBusy(false);
   }
 }

 async function verify(e:React.FormEvent){

   e.preventDefault();
   setBusy(true);
   setError('');
   setMessage('');

   try{

     const {data,error}=await supabase().auth.verifyOtp({
       email:pendingEmail,
       token:otp.trim(),
       type:'recovery'
     });

     if(error||!data.user||!data.session)
       throw new Error('Invalid OTP');

     setVerifiedId(data.user.id);
     setOtp('');
     setStep('password');

   }catch{
     setError('الرمز غير صحيح أو منتهي الصلاحية.');
   }finally{
     setBusy(false);
   }
 }

 async function save(e:React.FormEvent){

   e.preventDefault();
   setError('');

   if(password.length<8){
     setError('كلمة المرور يجب ألا تقل عن 8 أحرف.');
     return;
   }

   if(password!==confirmPassword){
     setError('كلمتا المرور غير متطابقتين.');
     return;
   }

   setBusy(true);

   try{

     const s=supabase();

     const {data:{user},error:authError}=await s.auth.getUser();

     if(authError||!user||!verifiedId||user.id!==verifiedId)
       throw new Error('Invalid session');

     const {error}=await s.auth.updateUser({password});

     if(error)throw error;

     setPassword('');
     setConfirmPassword('');
     setStep('done');

     const {error:logoutError}=await s.auth.signOut();

     setMessage(logoutError
       ?'تم تغيير كلمة المرور. سجل خروجك ثم ادخل مجدداً.'
       :'تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.');

   }catch{
     setError('تعذر تغيير كلمة المرور. حاول مرة أخرى.');
   }finally{
     setBusy(false);
   }
 }

 return (

 <main className="wrap" style={{maxWidth:540,paddingTop:40}}>

 <div className="card">

 <h1>استعادة كلمة المرور</h1>

 {step==='email'&&<form onSubmit={e=>{
   e.preventDefault();
   void send(email);
 }}>

 <label className="field">

 <span>البريد الإلكتروني</span>

 <input className="input" type="email"
 required dir="ltr" autoComplete="email"
 value={email} onChange={e=>setEmail(e.target.value)}/>

 </label>

 <button className="btn gold" disabled={busy}>
 إرسال رمز التحقق
 </button>

 </form>}

 {step==='otp'&&<>

 <h2>أدخل رمز التحقق</h2>

 <p className="muted">{pendingEmail}</p>

 <form onSubmit={verify}>

 <label className="field">

 <span>رمز OTP المكون من 6 أرقام</span>

 <input className="input"
 inputMode="numeric"
 autoComplete="one-time-code"
 dir="ltr"
 maxLength={6}
 pattern="[0-9]{6}"
 placeholder="000000"
 required
 value={otp}
 onChange={e=>setOtp(e.target.value.replace(/[^0-9]/g,''))}
 style={{
 textAlign:'center',
 fontSize:24,
 letterSpacing:8
 }}/>

 </label>

 <button className="btn gold" disabled={busy}>
 تأكيد الرمز
 </button>

 </form>

 <div className="row" style={{marginTop:15}}>

 <button className="btn ghost" disabled={busy}
 onClick={()=>send(pendingEmail)}>
 إعادة إرسال الرمز
 </button>

 <button className="btn ghost" disabled={busy}
 onClick={()=>{
 setStep('email');
 setOtp('');
 setMessage('');
 setError('');
 }}>
 تغيير البريد
 </button>

 </div>

 </>}

 {step==='password'&&<form onSubmit={save}>

 <label className="field">

 <span>كلمة المرور الجديدة</span>

 <input className="input" type="password"
 minLength={8} required autoComplete="new-password"
 value={password}
 onChange={e=>setPassword(e.target.value)}/>

 </label>

 <label className="field">

 <span>تأكيد كلمة المرور</span>

 <input className="input" type="password"
 minLength={8} required autoComplete="new-password"
 value={confirmPassword}
 onChange={e=>setConfirmPassword(e.target.value)}/>

 </label>

 <button className="btn gold" disabled={busy}>
 حفظ كلمة المرور
 </button>

 </form>}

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
