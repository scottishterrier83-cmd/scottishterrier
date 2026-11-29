'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {copy} from '../lib/copy.js';

export function PublicForm({kind='enquiry',lang='en',dog=null,litter=null,litterOptions=[],preselectedLitter=''}){
 const router=useRouter(),d=copy[lang],wait=kind==='waitlist',visit=kind==='visit',contact=kind==='contact';const[busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState(null),[method,setMethod]=useState('WhatsApp'),[started,setStarted]=useState('');useEffect(()=>setStarted(String(Date.now())),[]);
 async function submit(e){e.preventDefault();setBusy(true);setError('');const fd=new FormData(e.currentTarget),body=Object.fromEntries(fd.entries());body.consent=fd.has('consent');body.dogId=dog?.id||'';body.litterId=wait?(fd.get('litter_id')||''):(litter?.id||'');try{const res=await fetch(`/api/forms/${kind}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const out=await res.json();if(!res.ok)throw new Error(out.error||'Could not save this form. Please try again.');setResult(out);router.replace(`/confirmation/${encodeURIComponent(out.reference)}?kind=${kind}&lang=${lang}${out.needsReview?'&review=1':''}${out.emailSent===false?'&email=failed':''}`);}catch(err){setError(err.message);}finally{setBusy(false)}}
 if(result)return <section className="confirmation"><p className="eyebrow">SCOTTISH TERRIER COMPANY</p><h1>{d.thanks}</h1><p>Your reference: <strong>{result.reference}</strong></p>{result.needsReview&&<p className="notice">The selected dog may no longer be available; the owner will confirm. This enquiry does not reserve the dog.</p>}{wait&&<p>You may contact the owner to request removal from the waiting list.</p>}<Link className="button" href={`/?lang=${lang}`}>{d.home}</Link></section>;
 return <form className="form-card" onSubmit={submit}>
  {(dog||litter)&&<div className="selected"><strong>{dog?.name||litter?.label}</strong> · {dog?.reference||litter?.reference} · {dog?.status||litter?.status}</div>}<input type="hidden" name="startMs" value={started}/>
  {!contact&&kind!=='waitlist'&&!visit&&<p className="form-notice">{d.notice}</p>}{wait&&<p className="form-notice verbatim">{d.waitNotice}</p>}{visit&&<p className="form-notice">{d.notice}</p>}
  <label>{d.name}<input name="name" required autoComplete="name" maxLength={160}/></label>
  <div className="form-row"><label>{d.phone}{contact?<input name="phone" type="tel" autoComplete="tel"/>:<input name="phone" required type="tel" autoComplete="tel" placeholder="+1 555 000 0000"/>}</label><label>{d.email}<input name="email" type="email" autoComplete="email" required={kind==='enquiry'&&method==='Email'}/></label></div>
  {!contact&&<label>Country or general location<input name="location" required autoComplete="country-name"/></label>}
  {wait&&<><div className="form-row"><label>Preferred gender<select name="gender"><option>No preference</option><option>Male</option><option>Female</option></select></label><label>Preferred coat colour<input name="colour" placeholder="No preference"/></label></div><label>Preferred litter<select name="litter_id" defaultValue={preselectedLitter}><option value="">No preference</option><option value="not-sure">Not sure</option>{litterOptions.map(x=><option key={x.id} value={x.id}>{x.reference} · {x.label}</option>)}</select></label></>}
  {visit&&<label>Two preferred dates or time windows<input name="dates" required placeholder="Suggest two suitable times"/></label>}
  {!wait&&!visit&&!contact&&<label>Preferred contact method<select name="method" value={method} onChange={e=>setMethod(e.target.value)}><option>WhatsApp</option><option>Phone call</option><option>Email</option></select></label>}
  {contact&&<label>Message<textarea name="message" required rows={5} maxLength={2000}/></label>}
  {!contact&&<label>Message<textarea name="message" rows={5} maxLength={2000} placeholder="Tell us about your household and the kind of companion you are looking for."/></label>}
  <label className="check"><input type="checkbox" name="consent" required/> {d.consent} <Link href={`/policy/privacy?lang=${lang}`}>Privacy Policy</Link></label>
  <label className="trap" aria-hidden="true">Leave blank<input name="honey" tabIndex={-1} autoComplete="off"/></label>
  {error&&<p role="alert" className="form-error">{error}</p>}<button className="button" type="submit" disabled={busy}>{busy?'Sending…':wait?d.wait:visit?'Request a visit':contact?'Send message':d.send}</button>
 </form>
}
