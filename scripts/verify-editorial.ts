import assert from'node:assert/strict';
import{writeFile}from'node:fs/promises';
import{cms}from'./cms-client';
import{connect}from'./emdash-api';
const c=await cms();const api=await connect();const slug='codex-migration-check-'+Date.now();let id:string|undefined;
const results:string[]=[];
try{
 let r=await c.call('content_create',{collection:'posts',slug,data:{title:'移行検証用の記事',content:'## 編集の確認\n\nCodexから作成した検証用の下書きです。',post_date:new Date().toISOString()}});id=r.item.id;
 assert.equal(r.item.status,'draft');results.push('MCP creates draft from Markdown');
 r=await c.call('content_get',{collection:'posts',id});const oldRev=r._rev;
 await c.call('content_update',{collection:'posts',id,_rev:oldRev,data:{title:'公開版の検証'}});
 await assert.rejects(c.call('content_update',{collection:'posts',id,_rev:oldRev,data:{title:'競合する更新'}}),/CONFLICT|REV|changed|revision/i);results.push('stale revision is rejected');
 r=await c.call('content_get',{collection:'posts',id});await c.call('content_publish',{collection:'posts',id,_rev:r._rev});
 r=await c.call('content_get',{collection:'posts',id});await c.call('content_update',{collection:'posts',id,_rev:r._rev,data:{title:'未公開の編集'}});
 r=await c.call('content_get',{collection:'posts',id});assert.equal(r.item.data.title,'未公開の編集');assert.equal(r.item.liveData.title,'公開版の検証');assert.equal(r.item.status,'published');results.push('editing a published article stages a draft and retains the live version');
 const media=await c.call('media_upload',{filename:'codex-migration-check.png',contentType:'image/png',base64:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/c1sAAAAASUVORK5CYII=',alt:'移行検証用'});const mediaId=media.item?.id||media.media?.id||media.id;assert.ok(mediaId,JSON.stringify(media));await api.request('media/'+mediaId,{method:'DELETE'});results.push('MCP uploads media to R2');
 await writeFile('data/migration/editorial-verification.json',JSON.stringify({verifiedAt:new Date().toISOString(),results},null,2));console.log(results.join('\n'));
}finally{if(id){await api.request(`content/posts/${id}`,{method:'DELETE'});console.log('Disposable verification article moved to trash.')}}
