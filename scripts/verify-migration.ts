import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { load } from 'cheerio';
import { connect } from './emdash-api';
import { type LegacyPost, type Asset, originalDate, publishedStatus } from './migration-lib';
const {url,hostname,request}=await connect();
const root='data/migration';
const source=(JSON.parse(await readFile(root+'/posts.json','utf8')) as LegacyPost[]).map(p=>({...p,slug:String(p.slug)}));
const manifest=JSON.parse(await readFile(root+'/manifest.json','utf8')) as {assets:Asset[]};
const progress=JSON.parse(await readFile(`${root}/progress-${hostname}.json`,'utf8'));
const problems:string[]=[];
let checkedPosts=0,checkedMedia=0;
function require(condition:boolean,message:string){if(!condition)problems.push(message);}
function strings(value:unknown):string[]{if(!value||typeof value!=='object')return[];const v=value as Record<string,unknown>;return [...(typeof v.text==='string'?[v.text]:[]),...Object.values(v).flatMap(x=>Array.isArray(x)?x.flatMap(strings):strings(x))];}
const norm=(s:string)=>s.replace(/\s+/g,'').normalize('NFC');
async function checkPost(post:LegacyPost){
 const r=await request('content/posts/'+encodeURIComponent(post.slug));const item=r.item||r;
 require(item.slug===post.slug,`slug changed: ${post.slug}`);
 require(item.status===publishedStatus(post),`status changed: ${post.slug}`);
 require(item.data.title===(post.title||`無題の記事（${post.slug}）`),`title changed: ${post.slug}`);
 require(new Date(item.data.post_date).getTime()===new Date(originalDate(post)).getTime(),`date changed: ${post.slug}`);
 require(Boolean(item.data.has_asuki_sticker)===(post.hasAsukiSticker===true),`sticker changed: ${post.slug}`);
 const serialized=JSON.stringify(item.data);
 require(!serialized.includes('blob.core.windows.net'),`Azure reference remains: ${post.slug}`);
 const $=load(post.htmlContent||post.content,null,false);$('script,style,noscript').remove();
 const sourceText=norm($.root().text());const migrated=norm(strings(item.data.content).join(''));
 require(migrated===sourceText,`body text differs: ${post.slug} (${sourceText.length} -> ${migrated.length})`);
 const [c,t]=await Promise.all([request(`content/posts/${item.id}/terms/category`),request(`content/posts/${item.id}/terms/tag`)]);
 const cats=c.terms||c.items||[];const tags=t.terms||t.items||[];
 require(JSON.stringify(cats.map((x:any)=>x.slug).sort())===JSON.stringify(post.category?[post.category]:[]),`category differs: ${post.slug}`);
 require(JSON.stringify(tags.map((x:any)=>x.label).sort())===JSON.stringify([...(post.tags||[])].sort()),`tags differ: ${post.slug}`);
 checkedPosts++;
}
for(let i=0;i<source.length;i+=3)await Promise.all(source.slice(i,i+3).map(checkPost));
const remoteMedia=new Map<string,any>();
let mediaCursor:string|undefined;
do{const page=await request('media?limit=100'+(mediaCursor?'&cursor='+encodeURIComponent(mediaCursor):''));for(const item of page.items||page.media||[])remoteMedia.set(item.id,item);mediaCursor=page.nextCursor;}while(mediaCursor);
for(const [hash,media] of Object.entries(progress.media) as [string,{id:string;url:string}][]){
 const asset=manifest.assets.find(a=>a.sha256===hash)!;const item=remoteMedia.get(media.id);require(!!item,`media missing: ${asset.filename}`);if(!item)continue;
 require(item.size===asset.bytes||item.sizeBytes===asset.bytes,`media size differs: ${asset.filename}`);
 const bytes=await readFile(root+'/'+asset.file);const sha1='sha1:'+createHash('sha1').update(bytes).digest('hex');
 require(item.contentHash===sha1||item.content_hash===sha1,`media checksum differs: ${asset.filename}`);checkedMedia++;
}
require(Object.keys(progress.posts).length===source.length,'article count mismatch');
require(manifest.assets.every(a=>!!progress.media[a.sha256]),'some source assets were not imported');
const pages=JSON.parse(await readFile(root+'/pages.json','utf8'));
for(const page of pages){const r=await request('content/pages/'+page.slug);const item=r.item||r;require(item.status==='published',`page unpublished: ${page.slug}`);require(!JSON.stringify(item.data).includes('blob.core.windows.net'),`Azure reference on page: ${page.slug}`);}
const report={verifiedAt:new Date().toISOString(),url,checkedPosts,checkedMedia,sourceAssets:manifest.assets.length,checkedPages:pages.length,problems};
await writeFile(`${root}/verification-${hostname}.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));if(problems.length)process.exitCode=1;
