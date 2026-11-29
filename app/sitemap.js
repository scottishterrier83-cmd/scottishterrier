import {getDogs,getHistoricalDogs,getLitters,getArticles} from '../lib/data.js';
export const dynamic='force-dynamic';
export default async function sitemap(){
 const base=process.env.SITE_URL||'http://localhost:3000';
 const [dogs,oldDogs,upcoming,history,articles]=await Promise.all([getDogs(),getHistoricalDogs(),getLitters(false),getLitters(true),getArticles()]);
 const items=[{url:base,lastModified:new Date()},{url:`${base}/dogs`,lastModified:new Date()},{url:`${base}/litters`,lastModified:new Date()},{url:`${base}/history`,lastModified:new Date()},{url:`${base}/guide`,lastModified:new Date()},{url:`${base}/faq`,lastModified:new Date()},{url:`${base}/contact`,lastModified:new Date()}];
 for(const x of dogs)items.push({url:`${base}/dogs/${x.slug}`,lastModified:new Date(x.updated_at||x.created_at)});
 for(const x of [...upcoming,...history])items.push({url:`${base}/litters/${x.slug}`,lastModified:new Date(x.created_at)});
 for(const x of oldDogs)items.push({url:`${base}/dogs/${x.slug}`,lastModified:new Date(x.updated_at||x.created_at)});
 for(const x of articles)items.push({url:`${base}/guide/${x.slug}`,lastModified:new Date(x.reviewed_at||Date.now())});
 return items;
}
