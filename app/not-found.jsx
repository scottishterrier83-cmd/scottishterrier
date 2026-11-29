import Link from 'next/link';
export default function NotFound(){return <section className="page-heading"><p className="eyebrow">404</p><h1>Page not found</h1><p>This page is not available.</p><Link className="button" href="/">Return home</Link></section>}
export const metadata={title:'Page not found',robots:{index:false,follow:true}};
