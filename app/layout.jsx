import './globals.css';
import {Header,Footer} from '../components/site-shell.jsx';
import {Suspense} from 'react';
import {headers} from 'next/headers';

export const metadata={title:'Scottish Terrier Company',description:'Explore owner-published Scottish Terriers, litters, and breed information.'};
export default async function RootLayout({children}){const lang=(await headers()).get('x-site-lang')==='fr'?'fr':'en';return <html lang={lang}><body><Suspense fallback={<header className="site-header">SCOTTISH TERRIER COMPANY</header>}><Header/></Suspense><main id="main">{children}</main><Suspense fallback={<footer>SCOTTISH TERRIER COMPANY</footer>}><Footer/></Suspense></body></html>}
