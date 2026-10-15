import type { APIRoute } from 'astro';
export const POST: APIRoute = async ({ request, url, session, redirect }) => {
  if (request.headers.get('Origin') !== url.origin) return new Response('Forbidden', {status:403});
  session?.destroy();
  return redirect('/login',303);
};
