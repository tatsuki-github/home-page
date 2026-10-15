import 'dotenv/config';
import { setDefaultResultOrder } from 'node:dns';
setDefaultResultOrder('ipv4first');
import { readFile } from 'node:fs/promises';
import {spawn} from 'node:child_process';
export async function curlJson(url:string,token:string,options:RequestInit):Promise<Response>{
 const config=[`url = ${JSON.stringify(url)}`,`request = ${JSON.stringify(options.method||'GET')}`,`header = ${JSON.stringify('Authorization: Bearer '+token)}`,`header = "X-EmDash-Request: 1"`,`header = "Accept: application/json, text/event-stream"`, ...(options.body?[`header = "Content-Type: application/json"`,`data = ${JSON.stringify(String(options.body))}`]:[])].join('\n')+'\n';
 return new Promise((resolve,reject)=>{const child=spawn('curl',['-4','--silent','--show-error','--max-time','90','--config','-','--write-out','\n%{http_code}']);const chunks:Buffer[]=[];const errors:Buffer[]=[];child.stdout.on('data',b=>chunks.push(b));child.stderr.on('data',b=>errors.push(b));child.on('error',reject);child.on('close',code=>{if(code!==0)return reject(new Error('API connection failed: '+Buffer.concat(errors).toString().slice(0,200)));const text=Buffer.concat(chunks).toString();const pos=text.lastIndexOf('\n');resolve(new Response(text.slice(0,pos),{status:Number(text.slice(pos+1))}))});child.stdin.end(config)});
}
export async function connect() {
  const url = (process.env.EMDASH_URL || 'http://127.0.0.1:4321').replace(/\/$/, '');
  const hostname = new URL(url).hostname;
  let token = process.env.EMDASH_TOKEN;
  if (!token) { try { token = JSON.parse(await readFile(`data/migration/auth-${hostname}.json`,'utf8')).token; } catch {} }
  if (!token) throw new Error('EMDASH_TOKEN is required. Use the local-token or bootstrap-d1 script.');
  async function request(endpoint: string, options: RequestInit = {}): Promise<any> {
    for (let attempt=0; attempt<4; attempt++) {
      const fetchApi = url.startsWith('https:') && !(options.body instanceof FormData) ? (target:string,init:RequestInit)=>curlJson(target,token!,init) : fetch;
      const response = await fetchApi(url + '/_emdash/api/' + endpoint, { ...options, headers: { Authorization: `Bearer ${token}`, 'X-EmDash-Request': '1', ...(options.body && !(options.body instanceof FormData) ? {'Content-Type':'application/json'} : {}), ...options.headers }, signal: AbortSignal.timeout(120_000) });
      if ((response.status === 429 || response.status >= 500) && attempt < 3) { await new Promise(r=>setTimeout(r,1000*(attempt+1))); continue; }
      const text = await response.text();
      let body: any; try { body = JSON.parse(text); } catch { throw new Error(`${endpoint}: HTTP ${response.status}, unexpected response: ${text.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,300)}`); }
      if (!response.ok || !body.success) throw new Error(`${endpoint}: ${response.status} ${JSON.stringify(body.error || body).slice(0,500)}`);
      return body.data;
    }
  }
  return { url, hostname, request };
}
