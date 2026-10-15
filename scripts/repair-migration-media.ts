import { readFile } from 'node:fs/promises';
import { connect } from './emdash-api';
import { mediaLookup, resolveMedia, type Asset } from './migration-lib';
const {hostname,request}=await connect();
const manifest=JSON.parse(await readFile('data/migration/manifest.json','utf8')) as {assets:Asset[]};
const progress=JSON.parse(await readFile(`data/migration/progress-${hostname}.json`,'utf8'));
const lookup=mediaLookup(manifest.assets,progress.media);
let repaired=0;
for(const collection of ['posts','pages']){
 for(const {id} of Object.values(progress[collection]) as {id:string}[]){
  const current=await request(`content/${collection}/${id}`);const item=current.item;
  const before=JSON.stringify(item.data);if(!before.includes('blob.core.windows.net'))continue;
  const byUrl=new Map([...lookup.values()].map(m=>[m.url,m]));
  function replace(value:any):any{
   if(typeof value==='string'){
    if(value.includes('blob.core.windows.net')){
     const media=resolveMedia(value,lookup);if(!media)throw Error(`Unresolved legacy media reference in ${item.slug}: ${value}`);
     return media.url;
    }return value;
   }
   if(Array.isArray(value))return value.map(replace);
   if(value&&typeof value==='object'){
    const result=Object.fromEntries(Object.entries(value).map(([k,v])=>[k,replace(v)]));
    if(result._type==='image'&&result.asset){const media=byUrl.get(result.asset.url);if(media)result.asset={...result.asset,_ref:media.id,url:media.url,provider:'local'};}
    return result;
   }return value;
  }
  const data=replace(item.data);
  if(JSON.stringify(data)===before)continue;
  await request(`content/${collection}/${id}`,{method:'PUT',body:JSON.stringify({_rev:current._rev,data})});
  if(item.status==='published')await request(`content/${collection}/${id}/publish`,{method:'POST',body:JSON.stringify({})});
  console.log(`Repaired encoded media URLs: ${item.slug}`);repaired++;
 }
}
console.log(`Repaired ${repaired} entries.`);
