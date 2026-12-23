import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata={
 title:'كم المفروض؟ | خل الأسعار تتنافس عليك',
 description:'قارن أسعار المنتجات والخدمات من الموردين مباشرة في السعودية'
};

export default function RootLayout({
 children
}:{children:React.ReactNode}){

 return (
 <html lang="ar" dir="rtl">
 <body>

 <header className="top">
 <div className="wrap nav">

 <Link className="logo" href="/">
 ◈ كم المفروض؟
 <small>خلّ الأسعار تتنافس عليك</small>
 </Link>

 <nav>
 <Link href="/">قارن الأسعار</Link>
 <Link href="/user/login">دخول المستخدم</Link>
 <Link href="/login">دخول المورد</Link>
 </nav>

 </div>
 </header>

 {children}

 <footer className="wrap footer">
 كم المفروض؟ — الأسعار يحددها الموردون،
 تحقق من التفاصيل قبل الشراء. © 2026
 </footer>

 </body>
 </html>
 );
}
