import {notFound} from 'next/navigation';
import {getArticle} from '../../../lib/data.js';
import {getLang} from '../../../lib/copy.js';
import Link from 'next/link';
export const dynamic='force-dynamic';
export default async function GuideArticle({params,searchParams}){const{slug}=await params,sp=await searchParams,l=getLang(sp),a=await getArticle(slug);if(!a)notFound();const body=l==='fr'&&a.body_fr?a.body_fr:a.body_en,title=l==='fr'&&a.title_fr?a.title_fr:a.title_en;return <article className="article page-heading"><p className="eyebrow">{a.category}</p><h1>{title}</h1>{a.reviewed_at&&<p>Last reviewed: {a.reviewed_at}</p>}<div className="article-copy">{body.split('\n').filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}</div>{a.category==='Health'&&<p className="notice">For health and medical decisions, consult a veterinarian. Screening may reduce but cannot eliminate risk.</p>}<p className="actions"><Link className="button" href={`/dogs?lang=${l}`}>Explore Available Dogs</Link><Link className="button ghost" href={`/waitlist?lang=${l}`}>Join the Waiting List</Link></p></article>}
