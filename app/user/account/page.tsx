'use client';

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import {AccountProfile,getAccount} from '@/lib/accounts';

export default function BuyerAccount(){

 const router=useRouter();

 const [profile,setProfile]=useState<AccountProfile|null>(null);
 const [email,setEmail]=useState('');
 const [name,setName]=useState('');
 const [phone,setPhone]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');

 useEffect(()=>{
   let cancelled=false;

   async function load(){
     try{
       const {data:{user}}=await supabase().auth.getUser();

       if(cancelled)return;

       if(!user){
         router.replace('/user/login');
         return;
       }

       const p=await getAccount(user.id);

       if(cancelled)return;

       if(p.account_type!=='buyer'){
         router.replace('/dashboard');
         return;
       }

       setProfile(p);
       setEmail(user.email||'');
       setName(p.full_name);
       setPhone(p.phone);

     }catch(e){
       if(!cancelled)
         setError(e instanceof Error?e.message:'تعذر تحميل بيانات الحساب');
     }
   }

   void load();
   return()=>{cancelled=true};
 },[router]);

 async function save(e:React.FormEvent){
   e.preventDefault();

   if(!profile)return;

   setBusy(true);
   setMessage('');
   setError('');

   try{
     const {data,error}=await supabase()
       .from('account_profiles')
       .update({
         full_name:name.trim(),
         phone:phone.trim()
       })
       .eq('id',profile.id)
       .select('id,account_type,full_name,phone')
       .single();

     if(error||!data)
       throw error||new Error('لم يتم الحفظ');

     setProfile(data as AccountProfile);
     setMessage('تم حفظ بياناتك بنجاح.');

   }catch{
     setError('تعذر حفظ بياناتك. حاول مرة أخرى.');
   }finally{
     setBusy(false);
   }
 }

 async function signOut(){
   const {error}=await supabase().auth.signOut({scope:'local'});

   if(error)
     setError('تعذر تسجيل الخروج.');
   else
     router.replace('/user/login');
 }

 if(!profile)return (
 <main className="wrap">
 <div className="card">
 {error?<p className="error">{error}</p>:<p>جارٍ التحقق من الحساب...</p>}
 <Link href="/user/login">دخول المستخدم</Link>
 </div>
 </main>
 );

 return (
 <main className="wrap" style={{maxWidth:700,paddingTop:25}}>

 <div className="row between">
 <div>
 <h1>حسابي</h1>
 <p className="muted">ملفك الشخصي الخاص.</p>
 </div>

 <button className="btn ghost" onClick={signOut}>
 تسجيل خروج
 </button>
 </div>

 <div className="card">

 <h2>بياناتي الشخصية</h2>

 <p className="muted">
 لا تظهر هذه البيانات للموردين أو للمستخدمين الآخرين.
 </p>

 <form onSubmit={save}>

 <label className="field">
 <span>البريد الإلكتروني</span>
 <input className="input" readOnly value={email} dir="ltr"/>
 </label>

 <label className="field">
 <span>الاسم (اختياري)</span>
 <input className="input" maxLength={120}
 autoComplete="name" value={name}
 onChange={e=>setName(e.target.value)}/>
 </label>

 <label className="field">
 <span>رقم الجوال (اختياري، غير معلن)</span>
 <input className="input" type="tel" maxLength={30}
 autoComplete="tel" value={phone}
 onChange={e=>setPhone(e.target.value)}/>
 </label>

 <button className="btn gold" disabled={busy}>
 حفظ بياناتي
 </button>

 </form>

 {message&&<p className="ok" role="status">{message}</p>}
 {error&&<p className="error" role="alert">{error}</p>}

 </div>

 <Link className="btn" href="/">
 تصفح المنتجات وقارن الأسعار
 </Link>

 </main>
 );
}
