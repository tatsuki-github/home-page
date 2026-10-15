import { readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { connect } from './emdash-api';
import { type Asset, type LegacyPost, sha256, convertHtml, mediaLookup, resolveMedia, publishedStatus, originalDate } from './migration-lib';
const root='data/migration';
const {url,hostname,request}=await connect();
const manifest=JSON.parse(await readFile(root+'/manifest.json','utf8')) as {assets:Asset[]};
const posts=(JSON.parse(await readFile(root+'/posts.json','utf8')) as LegacyPost[]).map(post=>({...post,slug:String(post.slug)}));
const pages=JSON.parse(await readFile(root+'/pages.json','utf8')) as {slug:string;title:string;excerpt:string;html:string}[];
const progressPath=`${root}/progress-${hostname}.json`;
type Progress={url:string;media:Record<string,{id:string;url:string}>;posts:Record<string,{id:string;digest:string}>;pages:Record<string,{id:string;digest:string}>};
let progress:Progress={url,media:{},posts:{},pages:{}};
try{progress=JSON.parse(await readFile(progressPath,'utf8'));if(progress.url!==url)throw Error('Migration target mismatch');}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
let writes=Promise.resolve();
const save=()=>{ writes=writes.then(async()=>{await writeFile(progressPath+'.tmp',JSON.stringify(progress,null,2),{mode:0o600});await rename(progressPath+'.tmp',progressPath);}); return writes; };
if(process.argv.includes('--dry-run')){console.log(JSON.stringify({url,posts:posts.length,drafts:posts.filter(p=>p.published===false).length,assets:manifest.assets.length,uniqueAssetBytes:new Set(manifest.assets.map(a=>a.sha256)).size,pages:pages.length,alreadyImportedPosts:Object.keys(progress.posts).length},null,2));process.exit(0);}
console.log(`Import target: ${url}`);
async function uploadAsset(asset:Asset,i:number){
  if(progress.media[asset.sha256])return;
  const bytes=await readFile(path.join(root,asset.file));if(sha256(bytes)!==asset.sha256)throw Error(`Checksum mismatch: ${asset.filename}`);
  const mime = ({'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf','.gif':'image/gif'} as Record<string,string>)[path.extname(asset.filename).toLowerCase()] || asset.mime;
  const form=new FormData();form.set('file',new Blob([bytes],{type:mime}),asset.filename);
  if(mime.startsWith('image/')){
    const image=sharp(bytes);const metadata=await image.metadata();
    if(metadata.width)form.set('width',String(metadata.width));if(metadata.height)form.set('height',String(metadata.height));
    const tiny=await image.rotate().resize(16,16,{fit:'inside',withoutEnlargement:true}).png().toBuffer();
    form.set('thumbnail',new Blob([tiny],{type:'image/png'}),'placeholder.png');
  }
  const result=await request('media',{method:'POST',body:form});
  const media=result.media || result.item || result;
  if(!media.id || !media.url)throw Error(`Unexpected media response: ${JSON.stringify(result).slice(0,500)}`);
  progress.media[asset.sha256]={id:media.id,url:media.url.startsWith(url) ? media.url.slice(url.length):media.url};
  await save();if(i%10===0)console.log(`Media ${i+1}/${manifest.assets.length}`);
}
for(let offset=0;offset<manifest.assets.length;offset+=3){await Promise.all(manifest.assets.slice(offset,offset+3).map((asset,index)=>uploadAsset(asset,offset+index)));}
const lookup=mediaLookup(manifest.assets,progress.media);
const seed=JSON.parse(await readFile('seed/seed.json','utf8'));
async function terms(name:string){
  const data=await request(`taxonomies/${name}/terms`);
  const found=(data.items||data.terms||data) as {id:string;slug:string;label:string}[];
  for(const input of seed.taxonomies.find((t:any)=>t.name===name).terms){
    if(found.some(t=>t.slug===input.slug))continue;
    const r=await request(`taxonomies/${name}/terms`,{method:'POST',body:JSON.stringify(input)});
    found.push(r.term||r.item||r);
  }
  return found;
}
const categories=await terms('category');const tags=await terms('tag');
async function existing(collection:string,slug:string){try{const r=await request(`content/${collection}/${encodeURIComponent(slug)}`);return r.item||r;}catch(e){if(String(e).includes(': 404 '))return null;throw e;}}
async function importPost(post:LegacyPost,i:number){
  const digest=sha256(JSON.stringify(post));const saved=progress.posts[post.slug];
  if(saved){if(saved.digest!==digest)throw Error(`Source changed since import: ${post.slug}. Review instead of overwriting editor changes.`);return;}
  let item=await existing('posts',post.slug);
  const featured=post.thumbnail?resolveMedia(post.thumbnail,lookup):undefined;
  if(!item){
    const result=await request('content/posts',{method:'POST',body:JSON.stringify({slug:post.slug,status:'draft',createdAt:originalDate(post),publishedAt:post.published===false?null:originalDate(post),data:{title:post.title || `無題の記事（${post.slug}）`,excerpt:post.excerpt||'',content:convertHtml(post.htmlContent||post.content,lookup),post_date:originalDate(post),has_asuki_sticker:post.hasAsukiSticker===true,...(featured?{featured_image:{id:featured.id,url:featured.url,alt:post.title}}:{})}})});
    item=result.item||result;
  }
  if(item.slug!==post.slug)throw Error(`Slug changed: ${post.slug} -> ${item.slug}`);
  const cat=categories.filter(t=>t.slug===post.category).map(t=>t.id);
  const tagIds=(post.tags||[]).map(label=>{const t=tags.find(t=>t.label===label);if(!t)throw Error('Missing tag '+label);return t.id;});
  await request(`content/posts/${item.id}/terms/category`,{method:'POST',body:JSON.stringify({termIds:cat})});
  await request(`content/posts/${item.id}/terms/tag`,{method:'POST',body:JSON.stringify({termIds:tagIds})});
  if(publishedStatus(post)==='published')await request(`content/posts/${item.id}/publish`,{method:'POST',body:JSON.stringify({})});
  progress.posts[post.slug]={id:item.id,digest};await save();console.log(`Articles ${i+1}/${posts.length}`);
}
for(let offset=0;offset<posts.length;offset+=3){await Promise.all(posts.slice(offset,offset+3).map((post,index)=>importPost(post,offset+index)));}
for(const page of pages){
  const digest=sha256(JSON.stringify(page));if(progress.pages[page.slug]){if(progress.pages[page.slug].digest!==digest)throw Error('Fixed page source changed: '+page.slug);continue;}
  let item=await existing('pages',page.slug);
  if(!item){const result=await request('content/pages',{method:'POST',body:JSON.stringify({slug:page.slug,status:'draft',data:{title:page.title,excerpt:page.excerpt,content:convertHtml(page.html,lookup)}})});item=result.item||result;}
  await request(`content/pages/${item.id}/publish`,{method:'POST',body:JSON.stringify({})});
  progress.pages[page.slug]={id:item.id,digest};await save();
}
console.log(`Import complete: ${Object.keys(progress.posts).length} articles, ${Object.keys(progress.pages).length} pages, ${Object.keys(progress.media).length} unique media files.`);
