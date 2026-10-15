import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {connect} from './emdash-api';
import {HEADER_NAV_ITEMS} from '../src/original/lib/config/navigation';
const {hostname,request}=await connect();
const layouts=JSON.parse(await readFile('src/data/fixed-layouts.json','utf8'));
for(const [slug,layout] of Object.entries(layouts) as [string,any][]){
 if(slug==='runspot')continue;
 const data=await request(`content/pages/${slug}`);const item=data.item||data;
 if(JSON.stringify(item.data.content)===JSON.stringify(layout.blocks))continue;
 // Setup-only reconciliation, before editorial use is enabled.
 const updated=await request(`content/pages/${item.id}`,{method:'PUT',body:JSON.stringify({_rev:data._rev,data:{content:layout.blocks}})});
 await request(`content/pages/${item.id}/publish`,{method:'POST',body:JSON.stringify({_rev:updated._rev})});
 console.log('Layout content connected:',slug);
}
const current=await request('menus/primary');
const oldItems=current.items||current.menu?.items||[];
// The initial migration seed contains no editor changes at this stage.
for(const item of oldItems)await request(`menus/primary/items/${item.id}`,{method:'DELETE'});
for(const [sortOrder,item] of HEADER_NAV_ITEMS.entries()){
 const result=await request('menus/primary/items',{method:'POST',body:JSON.stringify({type:'custom',label:item.label,customUrl:item.href,sortOrder})});
 const parent=result.item||result;
 if(item.kind==='parent')for(const [order,child] of item.children.entries())await request('menus/primary/items',{method:'POST',body:JSON.stringify({type:'custom',label:child.label,customUrl:child.href,parentId:parent.id,sortOrder:order})});
}
console.log('Source navigation restored in CMS.');

const foot=await request('menus/footer');for(const item of foot.items||[])await request(`menus/footer/items/${item.id}`,{method:'DELETE'});
for(const [sortOrder,item] of [{label:'ランスポット',href:'/runspot'},{label:'ブログ',href:'/blog'},{label:'大会情報',href:'/race'},{label:'リンク集',href:'/links'},{label:'Withlete',href:'/withlete'},{label:'お問い合わせ',href:'/contact'}].entries())await request('menus/footer/items',{method:'POST',body:JSON.stringify({type:'custom',label:item.label,customUrl:item.href,sortOrder})});
console.log('Source footer restored in CMS.');
