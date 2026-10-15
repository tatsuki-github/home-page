/** Build immutable layout shells from the retained design; page copy comes from EmDash. */
import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {load} from 'cheerio';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {convertHtml,mediaLookup,type Asset} from './migration-lib';
const root='data/migration';
const source=JSON.parse(await readFile(root+'/pages.json','utf8')) as {slug:string;html:string}[];
const manifest=JSON.parse(await readFile(root+'/manifest.json','utf8')) as {assets:Asset[]};
const progress=JSON.parse(await readFile(root+'/progress-fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev.json','utf8'));
const lookup=mediaLookup(manifest.assets,progress.media);
const layouts:Record<string,{html:string;slots:{index:number;original:string;tag:string;open:string}[];blocks:any[]}>={};
const normal=(s:string)=>s.replace(/\s+/g,'').normalize('NFC');
await mkdir(root+'/layouts',{recursive:true});
for(const slug of ['runspot',...source.map(p=>p.slug)]){
 const output=path.resolve(root+'/layouts/'+slug+'.mjs');
 await build({entryPoints:[`src/original/pages/${slug}.tsx`],outfile:output,bundle:true,platform:'node',format:'esm',jsx:'automatic',packages:'external',alias:{'@original':path.resolve('src/original')}});
 const component=(await import(pathToFileURL(output).href)).default;
 const html=renderToStaticMarkup(createElement(component));
 const $=load(html,null,false);$('link[rel="preload"]').remove();
 $('button[aria-expanded]').attr('data-collapse','');
 const blocks:any[]=[];
 const slots:{index:number;original:string;tag:string;open:string}[]=[];
 const semantic=new Set(['h1','h2','h3','h4','h5','h6','p','li','blockquote','figcaption','small','dt','dd','a','button','div','span','b','strong','img']);
 function visit(el:any):void{
  if(el.type!=='tag')return;
  const node=$(el);if(['nav','script','style','svg'].includes(el.tagName))return;
  const descendants=node.find('h1,h2,h3,h4,h5,h6,p,li,blockquote,figure,img,div,button');
  const image=el.tagName==='img';
  const eligible=semantic.has(el.tagName)&&(image||normal(node.text()))&&(!descendants.length||image);
  if(eligible){
   const original=$.html(el);const converted=convertHtml(original,lookup);
   if(converted.length===1){const index=blocks.length;blocks.push({...converted[0],_key:`layout_${index}`});slots.push({index,original,tag:el.tagName,open:original.match(/^<[^>]+>/)![0]});node.replaceWith(`<!--CMS_SLOT_${index}-->`);return;}
  }
  for(const child of [...el.children||[]])visit(child);
 }
 if(slug!=='runspot')for(const el of $.root().children().toArray())visit(el);
 layouts[slug]={html:$.html(),slots,blocks};
 console.log(`${slug}: ${slots.length}/${blocks.length} content slots`);
}
await writeFile('src/data/fixed-layouts.json',JSON.stringify(layouts,null,2)+'\n');
