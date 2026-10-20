import type { APIRoute } from 'astro';

/**
 * RFC 8414 §3.2: Path-suffixed authorization server metadata discovery.
 * EmDash serves /.well-known/oauth-authorization-server/_emdash.
 * For the exact path /_emdash, fetch EmDash's metadata endpoint.
 * For other paths, return JSON 404.
 */
export const GET: APIRoute = async (context) => {
  const issuerPath = context.params.issuer || '';
  
  // Only support /_emdash (EmDash's issuer)
  if (issuerPath === '_emdash') {
    // This request should pass through to EmDash's handler
    // Since we're in an Astro page, we need to proxy to EmDash
    const metadataUrl = new URL('/.well-known/oauth-authorization-server/_emdash', context.url.origin);
    
    try {
      const response = await fetch(metadataUrl.toString(), {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        return new Response(
          JSON.stringify({
            error: 'upstream_error',
            error_description: `Failed to fetch authorization server metadata: ${response.status}`,
          }),
          {
            status: response.status,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
          }
        );
      }
      
      const metadata = await response.json();
      
      return new Response(JSON.stringify(metadata), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    } catch (error) {
      return new Response(
        JSON.stringify({
          error: 'internal_error',
          error_description: 'Failed to process authorization server metadata request',
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }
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
