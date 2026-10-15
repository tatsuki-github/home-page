import { load } from 'cheerio';
import { htmlToPortableText } from '@emdash-cms/gutenberg-to-portable-text';
import { createHash } from 'node:crypto';
export interface LegacyPost { title: string; slug: string; date: string; excerpt?: string; category?: string; tags?: string[]; thumbnail?: string; content: string; htmlContent?: string; published?: boolean; hasAsukiSticker?: boolean }
export interface Asset { source: string; aliases: string[]; filename: string; mime: string; file: string; bytes: number; sha256: string }
export const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex');
export function mediaLookup(assets: Asset[], mapping: Record<string, { id: string; url: string }>) {
  const lookup = new Map<string, { id: string; url: string }>();
  // Local files win over same-name legacy Azure files.
  for (const a of [...assets].sort((a, b) => Number(a.source.startsWith('/')) - Number(b.source.startsWith('/')))) {
    const media = mapping[a.sha256]; if (!media) continue;
    for (const alias of a.aliases) { lookup.set(alias, media); try { lookup.set(decodeURIComponent(alias).normalize('NFC'), media); } catch {} }
  }
  return lookup;
}
export function resolveMedia(url: string, lookup: Map<string, { id: string; url: string }>) {
  const clean = url.split('?')[0].split('#')[0];
  let canonical=clean;try{canonical=decodeURIComponent(clean).normalize('NFC');}catch{}
  const direct = lookup.get(clean) || lookup.get(canonical); if (direct) return direct;
  try {
    const parsed = new URL(clean, 'https://local.invalid');
    if (parsed.hostname === 'fabpro.jp' && parsed.pathname.startsWith('/wp-content/uploads/')) {
      const filename = decodeURIComponent(parsed.pathname.split('/').pop()!);
      return lookup.get('/images/' + filename) || lookup.get('/images/' + filename.replace(/-\d+x\d+(\.[^.]+)$/, '$1'));
    }
  } catch {}
  return undefined;
}
export function convertHtml(html: string, lookup: Map<string, { id: string; url: string }>) {
  const $ = load(html, null, false);
  $('script,style,noscript,link[rel="preload"]').remove();
  for (const el of $('*').toArray()) {
    for (const attr of Object.keys(el.attribs || {})) if (/^on/i.test(attr) || ['class', 'style'].includes(attr)) $(el).removeAttr(attr);
    for (const attr of ['src', 'href', 'poster']) {
      const old = $(el).attr(attr); if (!old) continue;
      const media = resolveMedia(old, lookup); if (media) $(el).attr(attr, media.url);
      else if (attr === 'href') $(el).attr(attr, old.replace(/^https?:\/\/fabpro\.jp(?=\/posts\/)/, ''));
    }
    $(el).removeAttr('srcset');
  }
  let counter = 0;
  const blocks = htmlToPortableText($.html(), { keyGenerator: () => `m${counter++}` });
  const byUrl = new Map([...lookup.values()].map(v => [v.url, v]));
  function fix(value: unknown): void {
    if (!value || typeof value !== 'object') return;
    const v = value as Record<string, unknown>;
    if (v._type === 'image' && v.asset && typeof v.asset === 'object') {
      const asset = v.asset as Record<string, unknown>; const match = byUrl.get(String(asset.url || asset._ref));
      if (match) { asset._ref = match.id; asset.url = match.url; asset.provider = 'local'; }
    }
    Object.values(v).forEach(child => Array.isArray(child) ? child.forEach(fix) : fix(child));
  }
  blocks.forEach(fix);
  return blocks;
}
export function publishedStatus(post: LegacyPost) { return post.published === false ? 'draft' : 'published'; }
export function originalDate(post: LegacyPost) {
  const value = post.date.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) throw new Error(`Invalid date: ${post.slug}`);
  return value + 'T00:00:00+09:00';
}
