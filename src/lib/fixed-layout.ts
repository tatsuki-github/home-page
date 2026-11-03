import {toHTML} from '@portabletext/to-html';
import layouts from '../data/fixed-layouts.json';
import type {PostData} from './content';
type Block={_key?:string;_type:string;[key:string]:any};
type Layout={html:string;slots:{index:number;original:string;tag:string;open:string}[];blocks:Block[]};
const shells=layouts as Record<string,Layout>;
const escape=(value:string)=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function render(block:Block){return toHTML([block] as any,{onMissingComponent:false,components:{types:{image:({value})=>{const url=value.asset?.url||value.url||'';return /^\/(?!\/)|^https:\/\//.test(url)?`<img src="${escape(url)}" alt="${escape(value.alt||'')}" loading="lazy"/>`:'';}}}})}
export function renderFixedPage(slug:string,data?:PostData){
 const layout=shells[slug];if(!layout)return null;
 const blocks=(data?.content as Block[]|undefined)||layout.blocks;
 const keyed=new Map(blocks.map(block=>[block._key,block]));
 // Stable keys retain the source layout when the copy changes in the EmDash editor.
 let html=layout.html;
 // Blocks added in the editor have no layout_ key; keep them at the position the editor placed them.
 const wrap=(run:Block[])=>`<div class="main__article--contents max-w-3xl mx-auto">${run.map(render).join('')}</div>`;
 const before=new Map<string,Block[]>();let run:Block[]=[];
 if(data)for(const block of blocks){if(block._key?.startsWith('layout_')){if(run.length)before.set(block._key,run);run=[]}else run.push(block)}
 for(const slot of layout.slots){const block=keyed.get(`layout_${slot.index}`);let replacement=slot.original;
  if(data){
   if(!block)replacement='';
   else if(JSON.stringify(block)!==JSON.stringify(layout.blocks[slot.index])){
    const rendered=render(block);const match=rendered.match(/^<(\w+)[^>]*>([\s\S]*)<\/\1>$/);
    replacement=slot.tag==='img'?rendered:match?`${slot.open}${match[2]}</${slot.tag}>`:rendered;
   }
  }
  const added=before.get(`layout_${slot.index}`);
  html=html.replace(`<!--CMS_SLOT_${slot.index}-->`,()=>(added?wrap(added):'')+replacement);
 }
 if(run.length)html=html.replace('</main>',()=>`${wrap(run)}</main>`);
 return html;
}
