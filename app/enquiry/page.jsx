import {PublicForm} from '../../components/public-form.jsx';
import {getLang,copy} from '../../lib/copy.js';
import {db} from '../../db.js';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Enquiry({searchParams}){const sp=await searchParams,l=getLang(sp),dog=sp.dog?await db.prepare("SELECT * FROM dogs WHERE id=? AND published=1 AND ((archived=0 AND status IN ('Available','Reserved','Upcoming')) OR (show_history=1 AND (status='Sold' OR archived=1)))").get(Number(sp.dog)):null,litter=sp.litter?await db.prepare("SELECT * FROM litters WHERE id=? AND published=1").get(Number(sp.litter)):null;return <><section className="page-heading"><p className="eyebrow">SCOTTISH TERRIER COMPANY</p><h1>{copy[l].send}</h1><p>{copy[l].notice}</p></section><PublicForm kind="enquiry" lang={l} dog={dog} litter={litter}/></>}
