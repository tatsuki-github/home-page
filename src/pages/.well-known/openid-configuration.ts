import type { APIRoute } from 'astro';

/**
 * OpenID Connect discovery (OIDC).
 * EmDash does not support OIDC. Return JSON 404 so Claude and other clients fall back to OAuth 2.0 discovery.
 */
export const GET: APIRoute = async () => {
  return new Response(
    JSON.stringify({
      error: 'not_found',
      error_description: 'OpenID Connect discovery is not supported. Use /.well-known/oauth-authorization-server/_emdash for OAuth 2.0 metadata.',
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
