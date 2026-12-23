'use client';

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {UserRound,LogOut} from 'lucide-react';
import {supabase} from '@/lib/supabase';
import {getAccount,AccountProfile,accountPath} from '@/lib/accounts';

export default function AccountNav(){

 const router=useRouter();
 const [uid,setUid]=useState<string|null>(null);
 const [loading,setLoading]=useState(true);
 const [profile,setProfile]=useState<AccountProfile|null>(null);

 useEffect(()=>{
   const {data:{subscription}}=supabase().auth.onAuthStateChange(
     (_event,session)=>{
       setUid(session?.user.id||null);
       setLoading(false);
     }
   );

   return()=>subscription.unsubscribe();
 },[]);

 useEffect(()=>{
   let cancelled=false;

   setProfile(null);

   if(uid){
     getAccount(uid).then(p=>{
       if(!cancelled)setProfile(p);
     }).catch(()=>{});
   }

   return()=>{cancelled=true};
 },[uid]);

 async function logout(){
   const {error}=await supabase().auth.signOut({scope:'local'});

   if(error){
     alert('تعذر تسجيل الخروج');
     return;
   }

   router.replace('/');
   router.refresh();
 }

 return (
 <nav style={{alignItems:'center',flexWrap:'wrap'}}>

 <Link href="/">قارن الأسعار</Link>

 {loading?null:!uid?<>

 <Link href="/user/login">دخول المستخدم</Link>

 <Link href="/login">دخول المورد</Link>

 </>:<>

 <Link href={profile?.id===uid
 ?accountPath(profile.account_type)
 :'/user/login'}
 style={{display:'flex',alignItems:'center',gap:9}}>

 <span style={{
 background:'#b78d44',
 borderRadius:'50%',
 width:42,
 height:42,
 display:'flex',
 alignItems:'center',
 justifyContent:'center',
 color:'white'
 }}>
 <UserRound size={24}/>
 </span>

 <span>
 {profile?.account_type==='supplier'?'لوحة المورد':'حسابي'}

 <small style={{
 display:'block',
 color:'#86d6a2',
 fontSize:11
 }}>
 ● مسجل الدخول
 </small>

 </span>

 </Link>

 <button onClick={logout}
 aria-label="تسجيل خروج"
 style={{
 background:'transparent',
 border:0,
 color:'white',
 cursor:'pointer'
 }}>
 <LogOut size={22}/>
 </button>

 </>}

 </nav>
 );
}
