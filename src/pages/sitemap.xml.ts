import type { APIRoute } from 'astro';
// Only the legacy-public archive belongs in the sitemap; protected URLs are excluded.
export const GET: APIRoute = ({ url }) => new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.origin}/blog</loc></url></urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
