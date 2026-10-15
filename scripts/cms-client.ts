import{readFile}from'node:fs/promises';
import{curlJson}from'./emdash-api';
export async function cms(){
 const{url,token}=JSON.parse(await readFile(new URL('../.emdash/editorial-token.json',import.meta.url),'utf8'));
 let id=0;
 async function rpc(method:string,params:Record<string,unknown>={}){
  const response=await curlJson(url+'/_emdash/api/mcp',token,{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:++id,method,params})});
  const text=await response.text();
  const payload=text.startsWith('event:')||text.startsWith('data:')?JSON.parse(text.split('\n').find(line=>line.startsWith('data: '))!.slice(6)):JSON.parse(text);
  if(!response.ok||payload.error)throw Error(JSON.stringify(payload.error||payload));
  return payload.result;
 }
 await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'fukuoka-codex',version:'1.0.0'}});
 async function call(name:string,args:Record<string,unknown>={}){const result=await rpc('tools/call',{name,arguments:args});if(result.isError)throw Error(JSON.stringify(result.content));return result.structuredContent||JSON.parse(result.content.find((c:any)=>c.type==='text').text)}
 return {rpc,call};
}
