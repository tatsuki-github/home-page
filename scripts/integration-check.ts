import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { connect } from './emdash-api';
const {url,hostname,request}=await connect();
const results:string[]=[];
for(const p of ['/','/posts/22_10_01','/runspot','/search','/contact']){
 const r=await fetch(url+p,{redirect:'manual'});assert.equal(r.status,302,p);assert.ok(r.headers.get('location')?.startsWith('/login?callbackUrl='),p);results.push(`anonymous ${p}: redirected to login`);
}
for(const p of ['/_emdash/api/search','/_emdash/api/snapshot','/_emdash/api/content/posts']){const r=await fetch(url+p,{redirect:'manual'});assert.equal(r.status,401,p);}
for(const p of ['/_emdash/api/setup','/_emdash/api/auth/register','/_emdash/api/auth/oauth/github']){const r=await fetch(url+p,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',redirect:'manual'});assert.equal(r.status,403,p);}
const blog=await fetch(url+'/blog');assert.equal(blog.status,200);assert.match(blog.headers.get('cache-control')||'',/no-store/);const html=await blog.text();assert.ok(html.includes('/posts/'));assert.ok(html.includes('border-t-[3px]'));assert.ok(!html.includes('blob.core.windows.net'));results.push('public blog renders migrated cards with no Azure dependency');
const login=await fetch(url+'/_emdash/api/auth/oauth/google?callbackUrl=%2Fposts%2F22_10_01',{redirect:'manual'});assert.equal(login.status,302);const target=new URL(login.headers.get('location')!);assert.equal(target.hostname,'accounts.google.com');assert.equal(target.searchParams.get('prompt'),'select_account');assert.equal(target.searchParams.get('redirect_uri'),url+'/_emdash/api/auth/oauth/google/callback');results.push('custom Google OAuth route is active; callback origin is correct');
const list=await request('content/posts?status=published&limit=1');const post=list.items[0];assert.ok(post);
const auth=await request('content/posts/'+encodeURIComponent(post.slug));assert.ok(auth.item.data.content);results.push('authorized API can load migrated article content');
const draftList=await request('content/posts?status=draft&limit=100');assert.equal(draftList.total,6);results.push('six source drafts remain drafts');
await writeFile(`data/migration/integration-${hostname}.json`,JSON.stringify({url,results},null,2));console.log(results.join('\n'));
