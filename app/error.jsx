'use client';
export default function ErrorPage({reset}){return <section className="page-heading"><p className="eyebrow">SCOTTISH TERRIER COMPANY</p><h1>We couldn’t load this page.</h1><p>Please try again.</p><button className="button" onClick={()=>reset()}>Retry</button></section>}
