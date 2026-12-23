'use client';

import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import {getAccount} from '@/lib/accounts';

export default function DashboardLayout({
 children
}:{children:React.ReactNode}){

 const router=useRouter();
 const [allowed,setAllowed]=useState(false);
 const [error,setError]=useState('');

 useEffect(()=>{
   let cancelled=false;

   async function check(){
     try{
       const {data:{user}}=await supabase().auth.getUser();

       if(cancelled)return;

       if(!user){
         router.replace('/login');
         return;
       }

       const profile=await getAccount(user.id);

       if(cancelled)return;

       if(profile.account_type!=='supplier'){
         router.replace('/user/account');
         return;
       }

       setAllowed(true);

     }catch{
       if(!cancelled)
         setError('تعذر التحقق من صلاحية الحساب.');
     }
   }

   void check();

   return()=>{cancelled=true};

 },[router]);

 if(error){
   return <main className="wrap">
   <div className="card">{error}</div>
   </main>;
 }

 if(!allowed){
   return <main className="wrap">
   <div className="card">جارٍ التحقق من صلاحية الحساب...</div>
   </main>;
 }

 return <>{children}</>;
}
