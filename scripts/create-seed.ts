import { readFile, writeFile } from 'node:fs/promises';
import type { LegacyPost } from './migration-lib';
import {HEADER_NAV_ITEMS} from '../src/original/lib/config/navigation';
const posts: LegacyPost[] = JSON.parse(await readFile('data/migration/posts.json', 'utf8'));
const tags = [...new Set(posts.flatMap(p => p.tags || []))].sort();
const baseFields = [ { slug: 'title', label: 'タイトル', type: 'string', required: true, searchable: true }, { slug: 'excerpt', label: '概要', type: 'text', searchable: true }, { slug: 'content', label: '本文', type: 'portableText', searchable: true } ];
const primary=HEADER_NAV_ITEMS.map(item=>({type:'custom',label:item.label,url:item.href,...(item.kind==='parent'?{children:item.children.map(child=>({type:'custom',label:child.label,url:child.href}))}:{})}));
const footer=[['ランスポット','/runspot'],['ブログ','/blog'],['リンク集','/links'],['Withlete','/withlete'],['お問い合わせ','/contact']].map(([label,url])=>({type:'custom',label,url}));
const seed = {
  $schema: 'https://emdashcms.com/seed.schema.json', version: '1',
  meta: { name: '福岡ランナーズ基地', description: '福岡から、走る楽しさを。', author: 'Withlete' },
  settings: { title: '福岡ランナーズ基地', tagline: '福岡から、走る楽しさを。' },
  collections: [
    { slug: 'posts', label: '記事', labelSingular: '記事', urlPattern: '/posts/{slug}', supports: ['drafts','revisions','preview','scheduling','search','seo'], fields: [ ...baseFields, { slug: 'featured_image', label: 'サムネイル', type: 'image' }, { slug: 'post_date', label: '掲載日', type: 'datetime', indexed: true, required: true }, { slug: 'has_asuki_sticker', label: 'あすきのイチオシ', type: 'boolean' }, { slug: 'latitude', label: '緯度（マップ用・任意）', type: 'number' }, { slug: 'longitude', label: '経度（マップ用・任意）', type: 'number' } ] },
    { slug: 'pages', label: '固定ページ', labelSingular: '固定ページ', urlPattern: '/{slug}', supports: ['drafts','revisions','preview','seo'], fields: baseFields },
  ],
  taxonomies: [
    { name: 'category', label: 'カテゴリ', labelSingular: 'カテゴリ', hierarchical: false, collections: ['posts'], terms: [ ['article','ブログ'], ['race','大会情報'], ['stadium','陸上競技場'], ['training','公園・練習場所'] ].map(([slug,label])=>({ slug, label })) },
    { name: 'tag', label: 'タグ', labelSingular: 'タグ', hierarchical: false, collections: ['posts'], terms: tags.map((label,i)=>({ slug: `tag-${i+1}`, label })) },
  ],
  menus: [ { name: 'primary', label: 'ヘッダーメニュー', items: primary }, { name: 'footer', label: 'フッターメニュー', items: footer } ],
};
await writeFile('seed/seed.json', JSON.stringify(seed, null, 2) + '\n');
console.log(`Seed created: 2 collections, ${tags.length} tags, 2 menus.`);
