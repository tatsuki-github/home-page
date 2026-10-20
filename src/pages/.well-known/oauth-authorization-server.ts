import type { APIRoute } from 'astro';

/**
 * RFC 8414 §3.1: Root OAuth authorization server metadata discovery.
 * EmDash only supports the path-suffixed variant (/_emdash).
 * Return JSON 404 for the root path so Claude and other clients fall back.
 */
export const GET: APIRoute = async () => {
  return new Response(
    JSON.stringify({
      error: 'not_found',
      error_description: 'Root authorization server metadata is not available. Use /.well-known/oauth-authorization-server/_emdash instead.',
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
