import layouts from '../data/article-layouts.json';
const originals=layouts as Record<string,{html:string;blocks:unknown[]}>;
function stable(value:unknown):unknown {
 if(Array.isArray(value))return value.map(stable);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([key])=>!key.startsWith('__')).sort(([a],[b])=>a.localeCompare(b)).map(([key,child])=>[key,key==='asset'&&child&&typeof child==='object'?{url:(child as {url?:string}).url}:stable(child)]));
 return value;
}
export function originalArticleHtml(slug:string,content:unknown[]){const original=originals[slug];return original&&JSON.stringify(stable(original.blocks))===JSON.stringify(stable(content))?original.html:null}
