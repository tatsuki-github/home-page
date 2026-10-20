import type { APIRoute } from 'astro';

/**
 * RFC 9728 §3.1: Path-suffixed resource metadata discovery.
 * EmDash serves the root /.well-known/oauth-protected-resource path.
 * For path-suffixed variants (e.g., /.well-known/oauth-protected-resource/_emdash/api/mcp),
 * fetch the root metadata and return it (the resource field already identifies /_emdash/api/mcp).
 */
export const GET: APIRoute = async (context) => {
  const resourcePath = context.params.resource || '';
  
  // Construct the URL for the root resource metadata endpoint
  const rootUrl = new URL('/.well-known/oauth-protected-resource', context.url.origin);
  
  try {
    // Fetch the root resource metadata
    const response = await fetch(rootUrl.toString(), {
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!response.ok) {
      return new Response(
        JSON.stringify({
          error: 'upstream_error',
          error_description: `Failed to fetch resource metadata: ${response.status}`,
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
    
    // Return the same metadata (the resource field already contains the full MCP endpoint URL)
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
        error_description: 'Failed to process resource metadata request',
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
