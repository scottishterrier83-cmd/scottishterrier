import {PublicForm} from '../../components/public-form.jsx';
import {getLang,copy} from '../../lib/copy.js';
import {getLitters} from '../../lib/data.js';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Waitlist({searchParams}){const sp=await searchParams,l=getLang(sp),litters=await getLitters(false);return <><section className="page-heading"><p className="eyebrow">SCOTTISH TERRIER COMPANY</p><h1>{copy[l].wait}</h1><p className="verbatim">{copy[l].waitNotice}</p></section><PublicForm kind="waitlist" lang={l} litterOptions={litters} preselectedLitter={sp.litter||''}/></>}
