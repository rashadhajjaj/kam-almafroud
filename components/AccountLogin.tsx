'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import {AccountType,accountPath,getAccount,loginPath} from '@/lib/accounts';

export default function AccountLogin({role}:{role:AccountType}){

 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [otp,setOtp]=useState('');
 const [pendingEmail,setPendingEmail]=useState('');
 const [mode,setMode]=useState<'login'|'signup'>('signup');
 const [busy,setBusy]=useState(false);
 const [checking,setChecking]=useState(true);
 const [msg,setMsg]=useState('');
 const [existingRole,setExistingRole]=useState<AccountType|null>(null);

 const router=useRouter();
 const supplier=role==='supplier';

 useEffect(()=>{
   let cancelled=false;

   async function check(){
     try{
       const {data:{user}}=await supabase().auth.getUser();

       if(!user||cancelled)return;

       const profile=await getAccount(user.id);

       if(cancelled)return;

       if(profile.account_type===role)
         router.replace(accountPath(role));
       else
         setExistingRole(profile.account_type);

     }catch(e){
       if(!cancelled)
         setMsg('تعذر التحقق من الحساب.');
     }finally{
       if(!cancelled)setChecking(false);
     }
   }

   void check();

   return()=>{cancelled=true};

 },[role,router]);

 async function routeUser(id:string){

   const profile=await getAccount(id);

   if(profile.account_type!==role){
     setExistingRole(profile.account_type);
     setMsg('هذا الحساب مسجل بنوع آخر.');
     return;
   }

   router.replace(accountPath(role));
 }

 async function submit(e:React.FormEvent){

   e.preventDefault();
   setBusy(true);
   setMsg('');

   try{

     const s=supabase();

     if(mode==='signup'){

       const {data,error}=await s.auth.signUp({
         email:email.trim(),
         password,
         options:{data:{account_type:role}}
       });

       if(error)throw error;

       if(data.session&&data.user){
         await routeUser(data.user.id);
       }else{
         setPendingEmail(email.trim());
         setOtp('');
         setPassword('');
         setMsg('أدخل رمز التحقق المرسل إلى بريدك الإلكتروني.');
       }

     }else{

       const {data,error}=await s.auth.signInWithPassword({
         email:email.trim(),
         password
       });

       if(error)throw error;

       if(data.user)await routeUser(data.user.id);
     }

   }catch(e){
     setMsg(e instanceof Error?e.message:'تعذر إكمال العملية.');
   }finally{
     setBusy(false);
   }
 }

 async function verify(e:React.FormEvent){

   e.preventDefault();
   setBusy(true);
   setMsg('');

   try{

     const {data,error}=await supabase().auth.verifyOtp({
       email:pendingEmail,
       token:otp.trim(),
       type:'email'
     });

     if(error||!data.user||!data.session)
       throw new Error('Invalid OTP');

     setPendingEmail('');
     await routeUser(data.user.id);

   }catch{
     setMsg('الرمز غير صحيح أو منتهي الصلاحية.');
   }finally{
     setBusy(false);
   }
 }

 async function resend(){

   setBusy(true);
   setMsg('');

   try{

     const {error}=await supabase().auth.resend({
       type:'signup',
       email:pendingEmail
     });

     if(error)throw error;

     setMsg('تم طلب إرسال رمز تحقق جديد.');

   }catch{
     setMsg('تعذر إعادة الإرسال. انتظر قليلاً ثم حاول مرة أخرى.');
   }finally{
     setBusy(false);
   }
 }

 async function logout(){

   setBusy(true);

   const {error}=await supabase().auth.signOut({scope:'local'});

   if(error){
     setMsg('تعذر تسجيل الخروج.');
   }else{
     setExistingRole(null);
     setMsg('');
     setPassword('');
     setPendingEmail('');
   }

   setBusy(false);
 }

 return (

 <main className="wrap" style={{maxWidth:540,paddingTop:30}}>

 <div className="card">

 <h1>{supplier?'بوابة الموردين':'حساب المستخدم'}</h1>

 <p className="muted">
 {supplier
 ?'أدر منشأتك وأسعارك وعروضك.'
 :'سجل حسابك الخاص وقارن عروض الموردين.'}
 </p>

 {checking?<p>جارٍ التحقق من الحساب...</p>

 :existingRole?<div>

 <p>
 أنت مسجل الدخول كـ
 {existingRole==='supplier'?' مورد':' مستخدم'}.
 </p>

 <div className="row">

 <Link className="btn" href={accountPath(existingRole)}>
 الانتقال إلى حسابي
 </Link>

 <button className="btn ghost" disabled={busy} onClick={logout}>
 تسجيل خروج
 </button>

 </div>

 </div>

 :pendingEmail?<>

 <h2>تأكيد البريد الإلكتروني</h2>

 <p className="muted">{pendingEmail}</p>

 <form onSubmit={verify}>

 <label className="field">

 <span>رمز التحقق OTP</span>

 <input
 className="input"
 inputMode="numeric"
 autoComplete="one-time-code"
 dir="ltr"
 placeholder="000000"
 maxLength={6}
 pattern="[0-9]{6}"
 required
 value={otp}
 onChange={e=>setOtp(e.target.value.replace(/[^0-9]/g,''))}
 style={{
 textAlign:'center',
 fontSize:24,
 letterSpacing:8
 }}
 />

 </label>

 <button className="btn gold" disabled={busy}>
 تأكيد الرمز
 </button>

 </form>

 <div className="row" style={{marginTop:15}}>

 <button className="btn ghost" disabled={busy} onClick={resend}>
 إعادة إرسال الرمز
 </button>

 <button className="btn ghost" disabled={busy}
 onClick={()=>{setPendingEmail('');setOtp('');setMsg('')}}>
 تغيير البريد
 </button>

 </div>

 </>:<>

 <div className="tabs">

 <button className={mode==='signup'?'active':''}
 onClick={()=>{setMode('signup');setMsg('')}}>
 حساب جديد
 </button>

 <button className={mode==='login'?'active':''}
 onClick={()=>{setMode('login');setMsg('')}}>
 تسجيل الدخول
 </button>

 </div>

 <form onSubmit={submit}>

 <label className="field">

 <span>البريد الإلكتروني</span>

 <input className="input" type="email"
 autoComplete="email" dir="ltr" required
 value={email} onChange={e=>setEmail(e.target.value)}/>

 </label>

 <label className="field">

 <span>كلمة المرور (6 أحرف على الأقل)</span>

 <input className="input" type="password"
 autoComplete={mode==='signup'?'new-password':'current-password'}
 minLength={6} required
 value={password} onChange={e=>setPassword(e.target.value)}/>

 </label>

 <button className="btn gold" disabled={busy}>
 {busy?'جارٍ المعالجة...':mode==='signup'?'إنشاء الحساب':'دخول'}
 </button>

 </form>

 <p style={{marginTop:15}}>

 <Link href="/forgot-password"
 style={{color:'#162d37',textDecoration:'underline'}}>
 نسيت كلمة المرور؟
 </Link>

 </p>

 <p className="muted">
 لكل بريد إلكتروني نوع حساب واحد.
 </p>

 <Link className="btn ghost"
 href={loginPath(supplier?'buyer':'supplier')}>
 {supplier?'أنا مستخدم / مشتري':'أنا مورد'}
 </Link>

 </>}

 {msg&&<p className="card" role="status">{msg}</p>}

 </div>
 </main>
 );
}
