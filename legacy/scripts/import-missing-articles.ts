/**
 * import-missing-articles.ts
 *
 * WordPressのXMLエクスポートを解析し、Azure Blob Storageにない'article'
 * カテゴリの記事を検出してアップロードする。
 *
 * Usage:
 *   npx tsx scripts/import-missing-articles.ts [--dry-run]
 *
 * --dry-run: アップロードせず、不足記事の一覧だけを表示する
 */

import 'dotenv/config';
import { readFileSync } from 'fs';
import { join } from 'path';
import { XMLParser } from 'fast-xml-parser';
import TurndownService from 'turndown';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import html from 'remark-html';
import { visit } from 'unist-util-visit';
import type { Root, Link } from 'mdast';
import { BlobServiceClient } from '@azure/storage-blob';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const XML_PATH = join(process.cwd(), 'temp', 'fabprojp.WordPress.2026-01-24.xml');
const DRY_RUN = process.argv.includes('--dry-run');
const ARTICLES_CONTAINER = process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles';

// ---------------------------------------------------------------------------
// WordPress types
// ---------------------------------------------------------------------------
interface WpCategory {
  '@_domain': string;
  '@_nicename': string;
  '#text': string;
}

interface WpPostMeta {
  'wp:meta_key': string;
  'wp:meta_value': string;
}

interface WpItem {
  title: string;
  link: string;
  pubDate?: string;
  'content:encoded'?: string;
  'excerpt:encoded'?: string;
  'wp:post_id': string;
  'wp:post_date'?: string;
  'wp:post_name': string;
  'wp:status': string;
  'wp:post_type': string;
  'wp:attachment_url'?: string;
  category?: WpCategory | WpCategory[];
  'wp:postmeta'?: WpPostMeta | WpPostMeta[];
}

type PostCategory = 'race' | 'stadium' | 'training' | 'article';

const categoryMapping: Record<string, PostCategory> = {
  race: 'race',
  '大会情報': 'race',
  stadium: 'stadium',
  '競技場情報': 'stadium',
  training: 'training',
  '練習場所': 'training',
  article: 'article',
  '記事': 'article',
};

// ---------------------------------------------------------------------------
// XML parse
// ---------------------------------------------------------------------------
function parseXml(xmlPath: string): WpItem[] {
  const content = readFileSync(xmlPath, 'utf-8');
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    textNodeName: '#text',
    parseAttributeValue: true,
    trimValues: true,
  });
  const result = parser.parse(content);
  const channel = result?.rss?.channel;
  if (!channel) throw new Error('Invalid XML: channel not found');
  return Array.isArray(channel.item) ? channel.item : channel.item ? [channel.item] : [];
}

function getCategories(item: WpItem): WpCategory[] {
  if (!item.category) return [];
  return Array.isArray(item.category) ? item.category : [item.category];
}

function resolveCategory(item: WpItem): PostCategory | undefined {
  const cats = getCategories(item);
  const cat = cats.find((c) => c['@_domain'] === 'category');
  if (!cat) return undefined;
  return categoryMapping[cat['@_nicename']] || categoryMapping[cat['#text']] || undefined;
}

function resolveTags(item: WpItem): string[] {
  return getCategories(item)
    .filter((c) => c['@_domain'] === 'post_tag')
    .map((c) => c['#text'] || c['@_nicename']);
}

function resolveThumbnail(
  item: WpItem,
  attachments: Map<string, WpItem>
): string | undefined {
  const metas = item['wp:postmeta'];
  const metaArray = metas ? (Array.isArray(metas) ? metas : [metas]) : [];
  const thumbId = metaArray.find((m) => m['wp:meta_key'] === '_thumbnail_id')?.['wp:meta_value'];
  if (!thumbId) return undefined;
  return attachments.get(String(thumbId))?.['wp:attachment_url'];
}

// ---------------------------------------------------------------------------
// HTML → Markdown → HTML
// ---------------------------------------------------------------------------
function htmlToMarkdown(rawHtml: string): string {
  const td = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
  });

  let cleaned = rawHtml
    .replace(/<!--\s*wp:[^>]*-->/g, '')
    .replace(/<!--\s*\/wp:[^>]*-->/g, '')
    .replace(/<div[^>]*class="wp-block-spacer"[^>]*>.*?<\/div>/g, '\n\n')
    .replace(
      /<figure[^>]*class="wp-block-image[^"]*"[^>]*><img[^>]*src="([^"]*)"[^>]*\/?><\/figure>/g,
      '![]($1)'
    )
    .replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*\/?>/g, '![$2]($1)')
    .replace(/<img[^>]*src="([^"]*)"[^>]*\/?>/g, '![]($1)')
    .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, '[$2]($1)')
    .replace(/<div[^>]*>/g, '')
    .replace(/<\/div>/g, '');

  return td.turndown(cleaned).replace(/\n{3,}/g, '\n\n').trim();
}

function remarkTargetBlank() {
  return function transformer(tree: Root) {
    visit(tree, 'link', (node: Link) => {
      const url = (node.url || '').toString();
      if (!/^https?:\/\//i.test(url) && !/^\/\//.test(url)) return;
      // @ts-ignore
      node.data = node.data || {};
      // @ts-ignore
      node.data.hProperties = Object.assign({}, node.data.hProperties || {}, {
        target: '_blank',
        rel: 'noopener noreferrer',
      });
    });
  };
}

async function markdownToHtml(md: string): Promise<string> {
  const result = await remark()
    .use(remarkGfm)
    .use(remarkTargetBlank)
    .use(html)
    .process(md);
  return result.toString();
}

// ---------------------------------------------------------------------------
// Blob Storage helpers
// ---------------------------------------------------------------------------
function getBlobClient(): BlobServiceClient {
  const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const key = process.env.AZURE_STORAGE_ACCOUNT_KEY;
  if (!account || !key) {
    throw new Error('AZURE_STORAGE_ACCOUNT_NAME / AZURE_STORAGE_ACCOUNT_KEY が未設定です');
  }
  const connStr = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  return BlobServiceClient.fromConnectionString(connStr);
}

async function listExistingSlugs(): Promise<Set<string>> {
  const client = getBlobClient();
  const container = client.getContainerClient(ARTICLES_CONTAINER);
  const slugs = new Set<string>();
  for await (const item of container.listBlobsFlat()) {
    if (item.name.endsWith('.json')) {
      slugs.add(item.name.replace(/\.json$/, ''));
    }
  }
  return slugs;
}

async function uploadJson(slug: string, body: string): Promise<void> {
  const client = getBlobClient();
  const container = client.getContainerClient(ARTICLES_CONTAINER);
  await container.createIfNotExists();
  const blob = container.getBlockBlobClient(`${slug}.json`);
  const buf = Buffer.from(body, 'utf-8');
  await blob.upload(buf, buf.length, {
    blobHTTPHeaders: { blobContentType: 'application/json' },
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  console.log('=== import-missing-articles ===');
  console.log(`DRY_RUN: ${DRY_RUN}`);
  console.log(`XML: ${XML_PATH}`);
  console.log(`Container: ${ARTICLES_CONTAINER}\n`);

  // 1. XMLを解析
  const allItems = parseXml(XML_PATH);

  // アタッチメントをマップ化
  const attachments = new Map<string, WpItem>();
  for (const item of allItems) {
    if (item['wp:post_type'] === 'attachment' && item['wp:attachment_url']) {
      attachments.set(String(item['wp:post_id']), item);
    }
  }

  // 全カテゴリの公開済み＋下書き投稿を抽出
  const articlePosts = allItems.filter(
    (item) =>
      item['wp:post_type'] === 'post' &&
      (item['wp:status'] === 'publish' || item['wp:status'] === 'draft')
  );

  console.log(`XML内の記事(公開済み+下書き): ${articlePosts.length} 件`);

  // 2. Blob Storageの既存スラグを取得
  console.log('Blob Storage の記事一覧を取得中...');
  const existingSlugs = await listExistingSlugs();
  console.log(`Blob Storage 既存記事: ${existingSlugs.size} 件\n`);

  // 3. 不足記事を特定
  const missingPosts: WpItem[] = [];
  for (const post of articlePosts) {
    let slug = post['wp:post_name'] || '';
    try { slug = decodeURIComponent(slug); } catch { /* keep as-is */ }

    if (!slug) {
      console.warn(`  ⚠ スラグなし: ${post.title} (id=${post['wp:post_id']})`);
      continue;
    }
    if (!existingSlugs.has(slug)) {
      missingPosts.push(post);
    }
  }

  console.log(`不足記事: ${missingPosts.length} 件`);
  if (missingPosts.length === 0) {
    console.log('追加すべき記事はありません。');
    return;
  }

  console.log('\n--- 不足記事一覧 ---');
  for (const p of missingPosts) {
    let slug = p['wp:post_name'] || '';
    try { slug = decodeURIComponent(slug); } catch { /* keep */ }
    console.log(`  • ${slug} — ${p.title}`);
  }
  console.log('');

  if (DRY_RUN) {
    console.log('--dry-run モード: アップロードをスキップしました。');
    return;
  }

  // 4. 不足記事をJSON化してアップロード
  let success = 0;
  let failed = 0;

  for (const post of missingPosts) {
    let slug = post['wp:post_name'] || '';
    try { slug = decodeURIComponent(slug); } catch { /* keep */ }

    const title = typeof post.title === 'string' ? post.title : String(post.title ?? '');
    const rawDate = post['wp:post_date'] || post.pubDate || '';
    const date = rawDate.split(' ')[0];
    const rawContent = post['content:encoded'] || '';
    const rawExcerpt = post['excerpt:encoded'] || '';

    const tags = resolveTags(post);
    const thumbnail = resolveThumbnail(post, attachments);
    const hasAsukiSticker = tags.some((t) => t === 'asuki' || t === 'あすきのイチオシ');

    try {
      const markdownContent = htmlToMarkdown(rawContent);
      const htmlContent = await markdownToHtml(markdownContent);

      const category = resolveCategory(post);

      const jsonObj: Record<string, unknown> = {
        title,
        date,
        slug,
        excerpt: rawExcerpt,
        ...(category ? { category } : {}),
        ...(tags.length > 0 ? { tags } : {}),
        ...(thumbnail ? { thumbnail } : {}),
        ...(hasAsukiSticker ? { hasAsukiSticker: true } : {}),
        published: post['wp:status'] === 'publish',
        content: markdownContent,
        htmlContent,
      };

      await uploadJson(slug, JSON.stringify(jsonObj, null, 2));
      console.log(`  ✅ アップロード完了: ${slug}`);
      success++;
    } catch (err) {
      console.error(`  ❌ 失敗: ${slug} — ${err}`);
      failed++;
    }
  }

  console.log(`\n完了: ✅ ${success} 件アップロード, ❌ ${failed} 件失敗`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
