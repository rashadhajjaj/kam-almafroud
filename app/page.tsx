'use client';

import {useEffect,useMemo,useState} from 'react';
import {Offer,categories,sar,supabase} from '@/lib/supabase';

export default function Home(){

 const [offers,setOffers]=useState<Offer[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [search,setSearch]=useState('');
 const [category,setCategory]=useState('');
 const [city,setCity]=useState('');
 const [sort,setSort]=useState('price');

 async function load(){
   try{
     const {data,error}=await supabase()
       .rpc('kam_public_offers');

     if(error)throw error;

     setOffers((data||[]) as unknown as Offer[]);

   }catch(e){
     setError(e instanceof Error?e.message:'تعذر تحميل الأسعار');
   }finally{
     setLoading(false);
   }
 }

 useEffect(()=>{load()},[]);

 const filtered=useMemo(()=>offers.filter(o=>
   (!category||o.category===category)&&
   (!city||o.city.includes(city))&&
   (!search||`${o.product_name} ${o.description||''} ${o.suppliers?.business_name||''}`
   .toLowerCase().includes(search.toLowerCase()))
 ),[offers,search,category,city]);

 const groups=useMemo(()=>{
   const m=new Map<string,Offer[]>();

   for(const o of filtered){
     const key=`${o.category}|${o.product_name.trim().toLowerCase()}`;
     m.set(key,[...(m.get(key)||[]),o]);
   }

   return [...m.values()].map(group=>({
     name:group[0].product_name,
     category:group[0].category,
     offers:group.sort((a,b)=>
       sort==='quality'
       ?(Number(b.suppliers?.verified)-Number(a.suppliers?.verified))
         ||(a.price+a.delivery_fee-b.price-b.delivery_fee)
       :a.price+a.delivery_fee-b.price-b.delivery_fee
     )
   }));
 },[filtered,sort]);

 function go(o:Offer){
   window.open(o.contact_url,'_blank','noopener,noreferrer');

   void supabase().rpc('kam_record_click',{
     target_offer:o.id
   }).then(()=>{},()=>{});
 }

 return <>

 <section className="hero">
 <div className="wrap">

 <h1>خلّ الأسعار تتنافس عليك</h1>

 <p>قارن عروض الموردين وتواصل معهم مباشرة — بدون عمولة على المشتري.</p>

 <div className="card" style={{color:'#203139'}}>
 <div className="grid">

 <input className="input" aria-label="بحث"
 placeholder="ابحث عن منتج أو خدمة..."
 value={search} onChange={e=>setSearch(e.target.value)}/>

 <select aria-label="التصنيف" value={category}
 onChange={e=>setCategory(e.target.value)}>
 <option value="">جميع التصنيفات</option>
 {categories.map(c=><option key={c}>{c}</option>)}
 </select>

 <input className="input" aria-label="المدينة"
 placeholder="المدينة (اختياري)"
 value={city} onChange={e=>setCity(e.target.value)}/>

 </div>
 </div>
 </div>
 </section>

 <main className="wrap">

 <div className="row between">

 <h2>عروض الموردين</h2>

 <div className="tabs">

 {[{id:'price',label:'الأرخص'},
 {id:'value',label:'أفضل قيمة سعرية'},
 {id:'quality',label:'المورد الموثق أولاً'}].map(t=>
 <button key={t.id}
 className={sort===t.id?'active':''}
 onClick={()=>setSort(t.id)}>
 {t.label}
 </button>)}

 </div>
 </div>

 <p className="muted">
 المقارنة بين أسماء منتجات متطابقة داخل التصنيف نفسه.
 لا تتوفر تقييمات جودة موثقة حالياً.
 </p>

 {loading?<div className="card">جارٍ تحميل الأسعار...</div>
 :error?<div className="error">{error}</div>
 :groups.length===0?<div className="card">
 لا توجد عروض سارية مطابقة حالياً.
 ادعُ مورداً لإضافة أسعاره.
 </div>

 :groups.map(g=>
 <section className="card" key={g.category+g.name}>

 <div className="row between">

 <div>
 <h2>{g.name}</h2>
 <span className="muted">{g.category} • {g.offers.length} عرض</span>
 </div>

 <span className="tag">
 من {sar(Math.min(...g.offers.map(o=>o.price+o.delivery_fee)))}
 </span>

 </div>

 {g.offers.map(o=>
 <div className="offer row between" key={o.id}>

 <div>
 <strong>{o.suppliers?.business_name||'مورد'}</strong>

 {o.suppliers?.verified&&
 <span className="tag">منشأة موثقة</span>}

 <div className="muted">
 {o.city} • صالح حتى {o.valid_until} •
 {o.description||'يرجى التأكد من المواصفات مع المورد'}
 </div>

 <div className="muted">
 السعر {sar(o.price)} + توصيل {sar(o.delivery_fee)}
 </div>

 </div>

 <div>

 <div className="price">{sar(o.price+o.delivery_fee)}</div>

 <button className="btn gold" onClick={()=>go(o)}>
 تواصل مع المورد ↗
 </button>

 </div>
 </div>)}

 </section>)}

 </main>
 </>
}
