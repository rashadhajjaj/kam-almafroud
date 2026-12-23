'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {supabase} from '@/lib/supabase';

export default function ResetPassword(){

 const [uid,setUid]=useState('');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [confirmPassword,setConfirmPassword]=useState('');
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 const [done,setDone]=useState(false);

 useEffect(()=>{

   async function check(){

     try{

       const hash=new URLSearchParams(window.location.hash.slice(1));
       const query=new URLSearchParams(window.location.search);

       if(hash.has('error')||query.has('error')){
         throw new Error('Invalid recovery link');
       }

       const {data:{user},error}=await supabase().auth.getUser();

       if(error||!user){
         throw new Error('Invalid session');
       }

       setUid(user.id);
       setEmail(user.email||'');

     }catch{
       setError('رابط الاستعادة غير صالح أو منتهي الصلاحية. اطلب رابطاً جديداً.');
     }finally{
       setLoading(false);
     }
   }

   void check();

 },[]);

 async function submit(e:React.FormEvent){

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

     if(authError||!user||user.id!==uid||!uid){
       throw new Error('Invalid session');
     }

     const {error}=await s.auth.updateUser({password});

     if(error)throw error;

     setDone(true);
     setPassword('');
     setConfirmPassword('');

     const {error:logoutError}=await s.auth.signOut();

     setMessage(logoutError
       ?'تم تغيير كلمة المرور. سجل خروجك ثم ادخل بكلمة المرور الجديدة.'
       :'تم تغيير كلمة المرور بنجاح. سجل الدخول بكلمة المرور الجديدة.');

   }catch{
     setError('تعذر تغيير كلمة المرور. حاول مرة أخرى أو اطلب رابطاً جديداً.');
   }finally{
     setBusy(false);
   }
 }

 return (
 <main className="wrap" style={{maxWidth:540,paddingTop:40}}>

 <div className="card">

 <h1>تعيين كلمة مرور جديدة</h1>

 {loading?<p>جارٍ التحقق من الرابط...</p>:done?

 <p className="ok">{message}</p>

 :uid?<>

 <p className="muted">الحساب: {email}</p>

 <form onSubmit={submit}>

 <label className="field">
 <span>كلمة المرور الجديدة</span>
 <input className="input" type="password"
 minLength={8} required
 autoComplete="new-password"
 value={password}
 onChange={e=>setPassword(e.target.value)}/>
 </label>

 <label className="field">
 <span>تأكيد كلمة المرور</span>
 <input className="input" type="password"
 minLength={8} required
 autoComplete="new-password"
 value={confirmPassword}
 onChange={e=>setConfirmPassword(e.target.value)}/>
 </label>

 <button className="btn gold" disabled={busy}>
 {busy?'جارٍ الحفظ...':'حفظ كلمة المرور الجديدة'}
 </button>

 </form>

 </>:null}

 {error&&<p className="error" role="alert">{error}</p>}

 <div className="row" style={{marginTop:20}}>

 <Link className="btn ghost" href="/forgot-password">
 طلب رابط جديد
 </Link>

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
