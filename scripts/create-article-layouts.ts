import{readFile,writeFile}from'node:fs/promises';
import{load}from'cheerio';
import{convertHtml,mediaLookup,resolveMedia}from'./migration-lib';
const posts=JSON.parse(await readFile('data/migration/posts.json','utf8'));
const manifest=JSON.parse(await readFile('data/migration/manifest.json','utf8'));
const progress=JSON.parse(await readFile('data/migration/progress-fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev.json','utf8'));
const lookup=mediaLookup(manifest.assets,progress.media);
const layouts:Record<string,unknown>={};
for(const post of posts){
 const raw=post.htmlContent||post.content;const $=load(raw,null,false);
 $('script,style,object,embed,form,input,button,link,meta').remove();
 for(const el of $('*').toArray())for(const attr of Object.keys(el.attribs||{})){
  const value=$(el).attr(attr)||'';
  if(/^on/i.test(attr)||attr==='srcset'){$(el).removeAttr(attr);continue}
  if(['src','href','poster'].includes(attr)){
   if(/^\s*(javascript|data:text\/html|vbscript):/i.test(value)){$(el).removeAttr(attr);continue}
   const media=resolveMedia(value,lookup);if(media)$(el).attr(attr,media.url);
   else if(attr==='href')$(el).attr(attr,value.replace(/^https?:\/\/fabpro\.jp(?=\/posts\/)/,''));
  }
 }
 layouts[String(post.slug)]={html:$.html(),blocks:convertHtml(raw,lookup)};
}
await writeFile('src/data/article-layouts.json',JSON.stringify(layouts));
console.log('Original article markup preserved:',posts.length);
