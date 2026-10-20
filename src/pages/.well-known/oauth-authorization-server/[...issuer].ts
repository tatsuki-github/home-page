import type { APIRoute } from 'astro';

/**
 * RFC 8414 §3.2: Path-suffixed authorization server metadata discovery.
 * EmDash serves /.well-known/oauth-authorization-server/_emdash.
 * For the exact path /_emdash, return EmDash's metadata in-process.
 * For other paths, return JSON 404.
 * 
 * Note: Worker self-fetch doesn't work reliably on Cloudflare Workers, so we generate the metadata directly.
 */
export const GET: APIRoute = async (context) => {
  const issuerPath = context.params.issuer || '';
  
  // Only support /_emdash (EmDash's issuer)
  if (issuerPath === '_emdash') {
    const origin = context.url.origin;
    
    // Generate the same metadata structure as EmDash's root endpoint
    const metadata = {
      issuer: `${origin}/_emdash`,
      authorization_endpoint: `${origin}/_emdash/oauth/authorize`,
      token_endpoint: `${origin}/_emdash/api/oauth/token`,
      scopes_supported: [
        'content:read',
        'content:write',
        'media:read',
        'media:write',
        'schema:read',
        'schema:write',
        'taxonomies:manage',
        'menus:manage',
        'settings:read',
        'settings:manage',
        'mcp:tools',
        'transfer:export',
        'transfer:analyze',
        'transfer:execute',
        'admin',
      ],
      response_types_supported: ['code'],
      grant_types_supported: [
        'authorization_code',
        'refresh_token',
        'urn:ietf:params:oauth:grant-type:device_code',
      ],
      code_challenge_methods_supported: ['S256'],
      registration_endpoint: `${origin}/_emdash/api/oauth/register`,
      token_endpoint_auth_methods_supported: ['none'],
      device_authorization_endpoint: `${origin}/_emdash/api/oauth/device/code`,
    };
    
    return new Response(JSON.stringify(metadata), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }
  
  // For any other issuer path, return 404
  return new Response(
    JSON.stringify({
      error: 'not_found',
      error_description: `Authorization server metadata for /${issuerPath} is not available. Only /_emdash is supported.`,
    }),
    {
      status: 404,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600',
      },
    }
  );
};

export const OPTIONS: APIRoute = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
};
