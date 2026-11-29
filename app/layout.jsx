import './globals.css';
import {Header,Footer} from '../components/site-shell.jsx';
import {Suspense} from 'react';
import {headers} from 'next/headers';
import {siteName,siteOrigin} from '../lib/seo.js';

export const metadata={
  metadataBase:new URL(siteOrigin()),
  title:{default:'Scottish Terriers, Litters & Breed Guide',template:`%s | ${siteName}`},
  description:'Explore owner-published Scottish Terrier dogs, planned and current litters, breed information, and ways to contact the Scottish Terrier Company.',
  alternates:{canonical:'/'},
  openGraph:{type:'website',siteName,title:'Scottish Terriers, Litters & Breed Guide',description:'Explore Scottish Terrier dogs, litters, breed information, and contact details from the Scottish Terrier Company.',url:'/'},
  twitter:{card:'summary'},
};
export default async function RootLayout({children}){const lang=(await headers()).get('x-site-lang')==='fr'?'fr':'en',structuredData={'@context':'https://schema.org','@type':'WebSite',name:siteName,url:siteOrigin()};return <html lang={lang}><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,'\\u003c')}}/><Suspense fallback={<header className="site-header">SCOTTISH TERRIER COMPANY</header>}><Header/></Suspense><main id="main">{children}</main><Suspense fallback={<footer>SCOTTISH TERRIER COMPANY</footer>}><Footer/></Suspense></body></html>}
