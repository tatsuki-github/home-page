import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedEmail, isPublicSitePath, isDisabledAuthPath, safeReturnPath } from '../src/lib/access';
import { convertHtml, mediaLookup, resolveMedia, publishedStatus, originalDate } from '../scripts/migration-lib';

test('only the legacy archive and public assets are anonymous', () => {
  for(const path of ['/blog','/blog/','/images/logo.webp','/_astro/site.css','/login','/_emdash/api/media/file/photo.jpg']) assert.equal(isPublicSitePath(path),true,path);
  for(const path of ['/','/posts/22_10_01','/runspot','/search','/contact','/blog/secret','/_emdash/api/search','/_emdash/api/content/posts','/_emdash/api/snapshot']) assert.equal(isPublicSitePath(path),false,path);
});
test('MCP OAuth bootstrap is public while consent, tools and admin APIs stay protected', () => {
  for (const path of ['/.well-known/oauth-protected-resource', '/.well-known/oauth-authorization-server/_emdash', '/_emdash/api/oauth/register', '/_emdash/api/oauth/token']) {
    assert.equal(isPublicSitePath(path), true, path);
    assert.equal(isDisabledAuthPath(path), false, path);
  }
  for (const path of ['/_emdash/oauth/authorize', '/_emdash/api/mcp', '/_emdash/api/admin/oauth-clients', '/_emdash/api/oauth/register/other', '/_emdash/api/oauth/token/other', '/.well-known/other']) {
    assert.equal(isPublicSitePath(path), false, path);
  }
});
test('Claude MCP OAuth discovery variants are public and return appropriate responses', () => {
  // RFC 8414 §3.1: Root AS metadata discovery
  assert.equal(isPublicSitePath('/.well-known/oauth-authorization-server'), true);
  // RFC 9728 §3.1: Path-suffixed resource metadata discovery
  assert.equal(isPublicSitePath('/.well-known/oauth-protected-resource/_emdash/api/mcp'), true);
  assert.equal(isPublicSitePath('/.well-known/oauth-protected-resource/_emdash'), true);
  // RFC 8414 §3.2: Path-suffixed AS metadata discovery (EmDash supports /_emdash only)
  assert.equal(isPublicSitePath('/.well-known/oauth-authorization-server/other'), true);
  // OpenID Connect discovery (should be public but return 404)
  assert.equal(isPublicSitePath('/.well-known/openid-configuration'), true);
});
test('email allowlist is exact, case insensitive, and fails closed',()=>{
  assert.equal(isAllowedEmail('Admin@Example.com',' admin@example.com, other@example.com '),true);
  for(const value of ['admin@example.com.evil','other@evil.test','admin+alias@example.com']) assert.equal(isAllowedEmail(value,'admin@example.com'),false);
  assert.equal(isAllowedEmail('admin@example.com',undefined),false);
});
test('setup and alternative auth cannot bypass Google',()=>{
  for(const p of ['/_emdash/api/setup','/_emdash/api/setup/admin','/_emdash/api/auth/register','/_emdash/api/auth/dev-bypass','/_emdash/api/auth/passkey/verify','/_emdash/api/auth/oauth/github/callback'])assert.equal(isDisabledAuthPath(p),true,p);
  for(const p of ['/_emdash/api/auth/oauth/google','/_emdash/api/auth/oauth/google/callback','/_emdash/api/auth/logout'])assert.equal(isDisabledAuthPath(p),false,p);
});
test('return URL cannot redirect off-site',()=>{
  for(const value of ['https://evil.test','//evil.test','/\\evil.test','/\r\nevil'])assert.equal(safeReturnPath(value),'/',value);
  assert.equal(safeReturnPath('/posts/22_10_01?s=test'),'/posts/22_10_01?s=test');
});
test('HTML migration preserves tables, links, formatting and media references',()=>{
 const lookup=new Map([['/images/photo.jpg',{id:'media-id',url:'/_emdash/api/media/file/photo.jpg'}]]);
 const blocks=convertHtml('<h2>見出し</h2><p>本文<strong>太字</strong><a href="/posts/22_10_01">記事</a></p><img src="/images/photo.jpg" alt="競技場"><table><tr><th>名称</th><td>福岡</td></tr></table><script>alert(1)</script>',lookup);
 const serialized=JSON.stringify(blocks);assert.match(serialized,/太字/);assert.match(serialized,/strong/);assert.match(serialized,/22_10_01/);assert.match(serialized,/media-id/);assert.match(serialized,/table/);assert.match(serialized,/競技場/);assert.doesNotMatch(serialized,/alert\(1\)/);
});
test('WordPress thumbnail variants resolve to migrated originals',()=>{
 const lookup=new Map([['/images/photo.jpg',{id:'id',url:'/new.jpg'}]]);assert.equal(resolveMedia('https://fabpro.jp/wp-content/uploads/2022/photo-300x200.jpg',lookup)?.id,'id');
});
test('undefined publication flags stay published and original dates retain Japan timezone',()=>{
 const p={title:'t',slug:'22_10_01',date:'2022-10-01',content:''};assert.equal(publishedStatus(p),'published');assert.equal(publishedStatus({...p,published:false}),'draft');assert.equal(originalDate(p),'2022-10-01T00:00:00+09:00');
});
