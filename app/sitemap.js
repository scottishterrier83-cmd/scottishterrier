import {getDogs,getSoldDogs,getHistoricalDogs,getLitters,getArticles,getParents,getFAQs} from '../lib/data.js';
import {siteOrigin} from '../lib/seo.js';

export const dynamic='force-dynamic';

function updated(value){
  if(!value)return undefined;
  const date=new Date(value);
  return Number.isNaN(date.getTime())?undefined:date;
}

export default async function sitemap(){
  const base=siteOrigin();
  const [dogs,soldDogs,oldDogs,upcoming,history,articles,parents,faqs]=await Promise.all([
    getDogs(),getSoldDogs(),getHistoricalDogs(),getLitters(false),getLitters(true),getArticles(),getParents(),getFAQs(false),
  ]);
  const reviewed=articles.filter(article=>article.reviewed_at);
  const pages=['/','/dogs','/litters','/history','/contact'];
  if(faqs.length)pages.push('/faq');
  if(reviewed.length)pages.push('/guide');
  const urls=new Map(pages.map(path=>[`${base}${path}`,{url:`${base}${path}`} ]));
  const add=(path,lastModified)=>{
    const item={url:`${base}${path}`},date=updated(lastModified);
    if(date)item.lastModified=date;
    urls.set(item.url,item);
  };
  for(const dog of [...dogs,...soldDogs,...oldDogs])add(`/dogs/${dog.slug}`,dog.updated_at||dog.created_at);
  for(const litter of [...upcoming,...history])add(`/litters/${litter.slug}`,litter.updated_at||litter.created_at);
  for(const article of reviewed)add(`/guide/${article.slug}`,article.reviewed_at);
  for(const parent of parents)add(`/parents/${parent.slug}`,parent.updated_at||parent.created_at);
  return [...urls.values()];
}
