import { build } from 'esbuild';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const routes = ['about_fabpro','about_fabpro/v2','about_fabpro/v3','withlete','links','contact','runshop','runspot/course'];
const pages = [];
await mkdir('data/migration/rendered', { recursive: true });
for (const route of routes) {
  const output = path.resolve('data/migration/rendered/' + route.replaceAll('/','-') + '.mjs');
  await build({ entryPoints: [`legacy/app/${route}/page.tsx`], outfile: output, bundle: true, platform: 'node', format: 'esm', jsx: 'automatic', packages: 'external', alias: { '@': path.resolve('legacy') }, plugins: [{ name: 'legacy-render-adapters', setup(b) {
    b.onResolve({filter:/^react(?:\/|$)/}, args => ({path:args.path,external:true}));
    b.onResolve({filter:/^(next\/image|next\/link|@\/components\/ui\/)/}, args => ({ path: args.path, namespace: 'legacy-adapter' }));
    b.onLoad({filter:/.*/, namespace:'legacy-adapter'}, args => ({ loader: 'tsx', contents: `import React from 'react';
      export default function Element({children,src,href,alt,width,height,...props}){return src ? <img src={src} alt={alt||''} width={width} height={height}/> : <a href={href}>{children}</a>}
      export const ScrollReveal=({children})=><>{children}</>;
      export const ButtonLink=({children,href,external})=><a href={href} target={external?'_blank':undefined}>{children}</a>;
      export const Breadcrumbs=()=>null;
      export const CollapsibleSection=({children,title})=><section><h2>{title}</h2>{children}</section>;
      export const EmptyState=({heading,description,ctaHref,ctaLabel})=><div><h2>{heading}</h2><p>{description}</p><a href={ctaHref}>{ctaLabel}</a></div>;
    ` }));
  }}] });
  const mod = await import(pathToFileURL(output).href);
  const html = renderToStaticMarkup(await mod.default({}));
  const $ = load(html, null, false); $('link[rel="preload"],nav,script,style').remove();
  $('h1').first().remove();
  for(const el of $('*').toArray()) {
    for(const name of Object.keys(el.attribs || {})) if(['class','style','aria-hidden'].includes(name) || name.startsWith('data-')) $(el).removeAttr(name);
  }
  // Flatten layout-only wrappers so the CMS editor contains content rather than the old design.
  for (const el of $('div,section,article,main').toArray().reverse()) $(el).replaceWith($(el).contents());
  const title = String(mod.metadata?.title || route).split(' | ')[0];
  pages.push({ slug: route.replaceAll('/','-'), path: '/'+route, title, excerpt: mod.metadata?.description || '', html: $.html() });
}
pages.push({slug:'stadium_vacancy_info',path:'/stadium_vacancy_info',title:'競技場 空き情報',excerpt:'福岡県内の陸上競技場の利用情報。',html:'<p>福岡県内の競技場の利用情報をお知らせします。最新の空き情報は各競技場の公式案内をご確認ください。</p><p>掲載競技場：博多の森、平和台、本城、久留米メイン、久留米サブ、小郡</p><p>カレンダーは有効なIDが未設定のため準備中です。</p><p><a href="https://drive.google.com/file/d/12Z-pHHT5F_RIzIsw9EcxbKIDocdTXwoO/view?usp=share_link">既存の空き情報PDFを確認する</a></p>'});
await writeFile('data/migration/pages.json', JSON.stringify(pages,null,2), { mode:0o600 });
console.log(`Exported ${pages.length} fixed pages from legacy sources.`);
