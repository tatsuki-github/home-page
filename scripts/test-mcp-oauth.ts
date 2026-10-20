/** Local-only regression: discovery → DCR → consent → PKCE → MCP draft editing. */
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';

const origin = new URL(process.env.MCP_TEST_URL || 'http://localhost:4321');
assert.ok(origin.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(origin.hostname), 'This test only runs against a local development server.');
const cookies = new Map<string, string>();
const cookieHeader = () => [...cookies.values()].join('; ');
function rememberCookies(response: Response) {
  for (const cookie of response.headers.getSetCookie()) {
    const pair = cookie.split(';')[0];
    cookies.set(pair.slice(0, pair.indexOf('=')), pair);
  }
}
function request(path: string, init: RequestInit = {}) {
  return fetch(new URL(path, origin), { ...init, redirect: 'manual', signal: AbortSignal.timeout(60_000) });
}
function jsonPost(body: unknown): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

const challengeResponse = await request('/_emdash/api/mcp', jsonPost({ jsonrpc: '2.0', id: 1, method: 'tools/list' }));
assert.equal(challengeResponse.status, 401, 'MCP must require a bearer token');
assert.match(challengeResponse.headers.get('www-authenticate') || '', /resource_metadata=/);
const resourceResponse = await request('/.well-known/oauth-protected-resource');
assert.equal(resourceResponse.status, 200, 'Resource discovery must work without login');
const resource = await resourceResponse.json();
assert.equal(resource.resource, `${origin.origin}/_emdash/api/mcp`);
assert.deepEqual(resource.authorization_servers, [`${origin.origin}/_emdash`]);
const metadataResponse = await request('/.well-known/oauth-authorization-server/_emdash');
assert.equal(metadataResponse.status, 200, 'Authorization server discovery must work without login');
const metadata = await metadataResponse.json();
assert.equal(metadata.issuer, `${origin.origin}/_emdash`);
for (const [key, path] of Object.entries({ registration_endpoint: '/_emdash/api/oauth/register', token_endpoint: '/_emdash/api/oauth/token', authorization_endpoint: '/_emdash/oauth/authorize' })) {
  assert.equal(metadata[key], `${origin.origin}${path}`);
}
console.log('PASS: unauthenticated MCP challenge and OAuth discovery');

// Test Claude MCP client discovery variants (RFC 9728 §3.1, RFC 8414 §3.1-3.2)
const rootASDiscovery = await request('/.well-known/oauth-authorization-server');
assert.equal(rootASDiscovery.status, 404, 'Root AS metadata should return 404 (EmDash uses path-suffixed /_emdash)');
assert.equal(rootASDiscovery.headers.get('content-type'), 'application/json');
const rootASBody = await rootASDiscovery.json();
assert.ok(rootASBody.error === 'not_found', 'Root AS 404 should be JSON with error field');

const oidcDiscovery = await request('/.well-known/openid-configuration');
assert.equal(oidcDiscovery.status, 404, 'OpenID Connect discovery should return 404 (EmDash uses OAuth 2.0)');
assert.equal(oidcDiscovery.headers.get('content-type'), 'application/json');

const pathSuffixedResource = await request('/.well-known/oauth-protected-resource/_emdash/api/mcp');
assert.equal(pathSuffixedResource.status, 200, 'Path-suffixed resource metadata should return EmDash metadata');
const pathSuffixedData = await pathSuffixedResource.json();
assert.equal(pathSuffixedData.resource, `${origin.origin}/_emdash/api/mcp`);
assert.deepEqual(pathSuffixedData.authorization_servers, [`${origin.origin}/_emdash`]);
assert.ok(Array.isArray(pathSuffixedData.scopes_supported), 'Path-suffixed resource metadata must include scopes_supported');
assert.ok(pathSuffixedData.scopes_supported.includes('content:read'), 'Path-suffixed resource metadata must include content:read scope');

const pathSuffixedAS = await request('/.well-known/oauth-authorization-server/_emdash');
assert.equal(pathSuffixedAS.status, 200, 'Path-suffixed AS metadata for /_emdash should work');
const pathSuffixedASData = await pathSuffixedAS.json();
assert.equal(pathSuffixedASData.issuer, `${origin.origin}/_emdash`);
assert.equal(pathSuffixedASData.authorization_endpoint, `${origin.origin}/_emdash/oauth/authorize`);
assert.equal(pathSuffixedASData.token_endpoint, `${origin.origin}/_emdash/api/oauth/token`);
assert.equal(pathSuffixedASData.registration_endpoint, `${origin.origin}/_emdash/api/oauth/register`);
assert.ok(Array.isArray(pathSuffixedASData.scopes_supported), 'Path-suffixed AS metadata must include scopes_supported');

// Test another path-suffixed resource variant (different resource path)
const anotherPathSuffixed = await request('/.well-known/oauth-protected-resource/_emdash');
assert.equal(anotherPathSuffixed.status, 200, 'Path-suffixed resource metadata with different suffix should work');
const anotherData = await anotherPathSuffixed.json();
assert.equal(anotherData.resource, `${origin.origin}/_emdash/api/mcp`, 'Resource field should always point to the MCP endpoint');

const unknownIssuer = await request('/.well-known/oauth-authorization-server/other');
assert.equal(unknownIssuer.status, 404, 'Unknown issuer path should return 404');
assert.equal(unknownIssuer.headers.get('content-type'), 'application/json');

console.log('PASS: Claude MCP OAuth discovery variants (path-suffixed, root, OIDC)');

const invalidExchange = await request('/_emdash/api/oauth/token', jsonPost({}));
assert.equal(invalidExchange.status, 400, 'Token endpoint must validate the grant, not require a session');
assert.equal((await invalidExchange.json()).error, 'invalid_request');
const preflight = await request('/_emdash/api/oauth/register', { method: 'OPTIONS' });
assert.equal(preflight.status, 204);

// A development session replaces Google login here; no production credentials are used.
const login = await request('/_emdash/api/auth/dev-bypass', { method: 'POST' });
assert.equal(login.status, 200, 'Local dev login');
rememberCookies(login);
assert.ok(cookies.size, 'Local login must create a session cookie');

let clientId: string | undefined;
let articleId: string | undefined;
try {
  const scopes = ['content:read', 'content:write', 'schema:read'];
  
  // Test Claude redirect URIs (claude.ai, Claude Desktop localhost, Claude Code localhost)
  const claudeRedirectUris = [
    'https://claude.ai/api/mcp/auth_callback',
    'http://localhost:3000/mcp/callback',
    'http://127.0.0.1:3000/mcp/callback',
  ];
  const claudeClient = await request('/_emdash/api/oauth/register', jsonPost({
    client_name: 'Claude MCP Client Test',
    redirect_uris: claudeRedirectUris,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none',
    scope: scopes.join(' '),
  }));
  assert.equal(claudeClient.status, 201, 'Claude redirect URIs must be accepted by DCR');
  const claudeReg = await claudeClient.json();
  assert.ok(claudeReg.client_id, 'Claude client registration must succeed');
  assert.deepEqual(claudeReg.redirect_uris?.sort(), claudeRedirectUris.sort(), 'Claude redirect URIs must be preserved');
  await request(`/_emdash/api/admin/oauth-clients/${claudeReg.client_id}`, { method: 'DELETE', headers: { Cookie: cookieHeader(), 'X-EmDash-Request': '1', Origin: origin.origin } });
  console.log('PASS: Claude MCP redirect URIs accepted (claude.ai, localhost)');
  
  const redirectUri = 'https://chatgpt.com/connector_platform_oauth_redirect';
  const registered = await request('/_emdash/api/oauth/register', jsonPost({
    client_name: 'Local MCP OAuth regression', redirect_uris: [redirectUri],
    grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'],
    token_endpoint_auth_method: 'none', scope: scopes.join(' '),
  }));
  assert.equal(registered.status, 201, 'Anonymous dynamic client registration');
  assert.equal(registered.headers.get('access-control-allow-origin'), '*');
  const client = await registered.json();
  assert.ok(typeof client.client_id === 'string', 'Registration must issue a client ID');
  clientId = client.client_id;

  const verifier = randomBytes(32).toString('base64url');
  const state = randomBytes(24).toString('base64url');
  const params = new URLSearchParams({ response_type: 'code', client_id: clientId!, redirect_uri: redirectUri,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
    scope: scopes.join(' '), state, resource: resource.resource });
  const consentPath = '/_emdash/oauth/authorize?' + params;
  const anonymousConsent = await request(consentPath);
  assert.equal(anonymousConsent.status, 302, 'Consent requires login');
  const loginLocation = new URL(anonymousConsent.headers.get('location')!, origin);
  assert.equal(loginLocation.pathname, '/login');
  assert.equal(loginLocation.searchParams.get('callbackUrl'), consentPath, 'Login must preserve all OAuth parameters');
  const adminLogin = await request('/_emdash/admin/login?' + new URLSearchParams({ redirect: consentPath }));
  assert.equal(new URL(adminLogin.headers.get('location')!, origin).searchParams.get('callbackUrl'), consentPath);
  const unsafeLogin = await request('/_emdash/admin/login?redirect=https://example.invalid');
  assert.equal(new URL(unsafeLogin.headers.get('location')!, origin).searchParams.get('callbackUrl'), '/');

  const consent = await request(consentPath, { headers: { Cookie: cookieHeader() } });
  assert.equal(consent.status, 200, 'Authenticated consent page');
  rememberCookies(consent);
  const html = await consent.text();
  const csrf = html.match(/name="csrf_token" value="([^"]+)"/)?.[1];
  assert.ok(csrf, 'Consent must include CSRF protection');
  const approval = new URLSearchParams(params);
  approval.delete('scope');
  for (const scope of scopes) approval.append('scope', scope);
  approval.set('csrf_token', csrf!);
  approval.set('action', 'approve');
  const approved = await request(consentPath, { method: 'POST',
    headers: { Cookie: cookieHeader(), 'Content-Type': 'application/x-www-form-urlencoded', Origin: origin.origin },
    body: approval });
  assert.equal(approved.status, 302, 'Approve consent');
  const callback = new URL(approved.headers.get('location')!);
  assert.ok(callback.searchParams.get('state') === state, 'OAuth state must be preserved');
  const code = callback.searchParams.get('code');
  assert.ok(code, 'Consent must issue an authorization code');
  const exchanged = await request('/_emdash/api/oauth/token', { method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: code!, code_verifier: verifier,
      client_id: clientId!, redirect_uri: redirectUri, resource: resource.resource }) });
  assert.equal(exchanged.status, 200, 'PKCE token exchange without session');
  let credentials = await exchanged.json();
  assert.ok(credentials.access_token && credentials.refresh_token, 'OAuth must return access and refresh tokens');
  console.log('PASS: dynamic registration, login return path, consent and PKCE exchange');

  const refreshed = await request('/_emdash/api/oauth/token', jsonPost({ grant_type: 'refresh_token', refresh_token: credentials.refresh_token }));
  assert.equal(refreshed.status, 200, 'OAuth token refresh without session');
  credentials = await refreshed.json();
  let rpcId = 0;
  async function rpc(method: string, params: Record<string, unknown>) {
    const response = await request('/_emdash/api/mcp', { ...jsonPost({ jsonrpc: '2.0', id: ++rpcId, method, params }),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: `Bearer ${credentials.access_token}` } });
    assert.equal(response.status, 200, `MCP ${method}`);
    const text = await response.text();
    const dataLine = text.split('\n').find(line => line.startsWith('data: '));
    const payload = JSON.parse(dataLine ? dataLine.slice(6) : text);
    assert.ok(!payload.error, `MCP ${method} must succeed`);
    return payload.result;
  }
  async function call(name: string, args: Record<string, unknown>) {
    const result = await rpc('tools/call', { name, arguments: args });
    if (result.isError) {
      const detail = result.content.filter((c: { type: string }) => c.type === 'text').map((c: { text: string }) => c.text).join(' ');
      throw new Error(`MCP tool ${name} failed: ${detail.slice(0, 500)}`);
    }
    return result.structuredContent || JSON.parse(result.content.find((c: { type: string }) => c.type === 'text').text);
  }
  await rpc('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'local-oauth-regression', version: '1.0.0' } });
  const tools = await rpc('tools/list', {});
  assert.ok(tools.tools.some((t: { name: string }) => t.name === 'content_update'), 'Content editing tool is available');
  const draft = await call('content_create', { collection: 'posts', slug: `mcp-oauth-check-${Date.now()}`, data: { title: 'Local OAuth test', content: 'Local draft verification.', post_date: new Date().toISOString() } });
  articleId = draft.item.id;
  assert.equal(draft.item.status, 'draft');
  const current = await call('content_get', { collection: 'posts', id: articleId });
  await call('content_update', { collection: 'posts', id: articleId, _rev: current._rev, data: { title: 'Local OAuth edited draft' } });
  const edited = await call('content_get', { collection: 'posts', id: articleId });
  assert.equal(edited.item.data.title, 'Local OAuth edited draft');
  assert.equal(edited.item.status, 'draft');
  const deniedAdmin = await request('/_emdash/api/admin/oauth-clients', { headers: { Authorization: `Bearer ${credentials.access_token}` } });
  assert.equal(deniedAdmin.status, 403, 'Editorial OAuth scopes must not grant administrative access');
  console.log('PASS: refreshed OAuth token reads and edits a draft through MCP; admin access is denied');
} finally {
  const headers = { Cookie: cookieHeader(), 'X-EmDash-Request': '1', Origin: origin.origin };
  if (articleId) {
    const cleanup = await request(`/_emdash/api/content/posts/${articleId}`, { method: 'DELETE', headers });
    assert.equal(cleanup.status, 200, 'Move disposable local draft to trash');
  }
  if (clientId) {
    const cleanup = await request(`/_emdash/api/admin/oauth-clients/${clientId}`, { method: 'DELETE', headers });
    assert.equal(cleanup.status, 200, 'Delete disposable local OAuth client');
  }
}
