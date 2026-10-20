import type { APIRoute } from 'astro';

/**
 * RFC 9728 §3.1: Path-suffixed resource metadata discovery.
 * EmDash serves the root /.well-known/oauth-protected-resource path.
 * For path-suffixed variants (e.g., /.well-known/oauth-protected-resource/_emdash/api/mcp),
 * return the same metadata in-process (the resource field already identifies /_emdash/api/mcp).
 * 
 * Note: Worker self-fetch doesn't work reliably on Cloudflare Workers, so we generate the metadata directly.
 */
export const GET: APIRoute = async (context) => {
  const origin = context.url.origin;
  
  // Generate the same metadata structure as EmDash's root endpoint
  const metadata = {
    resource: `${origin}/_emdash/api/mcp`,
    authorization_servers: [`${origin}/_emdash`],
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
    bearer_methods_supported: ['header'],
  };
  
  return new Response(JSON.stringify(metadata), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600',
    },
  });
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
