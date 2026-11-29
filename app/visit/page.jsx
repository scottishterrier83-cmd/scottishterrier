import {PublicForm} from '../../components/public-form.jsx';
import {getLang} from '../../lib/copy.js';
import {db} from '../../db.js';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Visit({searchParams}){const sp=await searchParams,l=getLang(sp),dog=sp.dog?await db.prepare('SELECT * FROM dogs WHERE id=?').get(Number(sp.dog)):null,litter=sp.litter?await db.prepare('SELECT * FROM litters WHERE id=?').get(Number(sp.litter)):null;return <><section className="page-heading"><p className="eyebrow">SCOTTISH TERRIER COMPANY</p><h1>Request a visit</h1><p>Suggest two suitable times. The owner will contact you to confirm arrangements. This request does not purchase or reserve a dog. The owner’s address is shared privately after confirmation.</p></section><PublicForm kind="visit" lang={l} dog={dog} litter={litter}/></>}
