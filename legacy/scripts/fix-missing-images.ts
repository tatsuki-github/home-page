/**
 * fix-missing-images.ts
 *
 * Blob上の全記事JSONをスキャンし、まだBlob化されていない画像を
 * ダウンロードしてimagesコンテナへアップロード、記事JSONのURLを更新する。
 *
 * Usage:
 *   npx tsx scripts/fix-missing-images.ts [--dry-run]
 */
import 'dotenv/config';
import { BlobServiceClient, ContainerClient } from '@azure/storage-blob';
import { basename } from 'path';

const DRY_RUN = process.argv.includes('--dry-run');
const account = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
const key = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
const articlesContainer = process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles';
const imagesContainer = process.env.AZURE_CONTAINER_NAME || 'images';
const BLOB_IMAGES_PREFIX = `https://${account}.blob.core.windows.net/${imagesContainer}/`;

function getContainerClient(container: string): ContainerClient {
  const conn = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  return BlobServiceClient.fromConnectionString(conn).getContainerClient(container);
}

// ファイル名をサニタイズ（ASCII以外はURLエンコード保持、サイズ指定除去）
function urlToFilename(url: string): string {
  const raw = url.split('?')[0]; // クエリ除去
  let name = basename(raw);
  // WordPress サイズ指定（-300x200.jpg など）を除去
  name = name.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
  return name;
}

function extractWpImageUrls(json: Record<string, unknown>): Set<string> {
  const urls = new Set<string>();

  const isWpUpload = (u: string) =>
    u.startsWith('http') && u.includes('/wp-content/uploads/');

  if (typeof json.thumbnail === 'string' && isWpUpload(json.thumbnail)) {
    urls.add(json.thumbnail);
  }

  for (const field of ['content', 'htmlContent'] as const) {
    const text = typeof json[field] === 'string' ? (json[field] as string) : '';
    for (const m of text.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)]+)\)/g)) {
      if (isWpUpload(m[1])) urls.add(m[1]);
    }
    for (const m of text.matchAll(/src=["'](https?:\/\/[^"']+)["']/g)) {
      if (isWpUpload(m[1])) urls.add(m[1]);
    }
    for (const m of text.matchAll(/^(https?:\/\/[^\s)]+)/gm)) {
      if (isWpUpload(m[1])) urls.add(m[1]);
    }
  }

  return urls;
}

// 画像をダウンロードしてBufferで返す
async function downloadImage(url: string): Promise<Buffer | null> {
  try {
    const httpsUrl = url.replace(/^http:/, 'https:');
    const res = await fetch(httpsUrl);
    if (!res.ok) {
      console.error(`    ❌ HTTP ${res.status}: ${url}`);
      return null;
    }
    return Buffer.from(await res.arrayBuffer());
  } catch (e) {
    console.error(`    ❌ fetch失敗: ${url} — ${e}`);
    return null;
  }
}

function getMimeType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg',
    png: 'image/png', gif: 'image/gif',
    webp: 'image/webp', svg: 'image/svg+xml',
  };
  return map[ext] ?? 'application/octet-stream';
}

// 記事JSON内のWP URLをBlob URLに置換
function replaceUrlsInJson(
  json: Record<string, unknown>,
  urlMap: Map<string, string>
): { updated: Record<string, unknown>; changed: boolean } {
  let text = JSON.stringify(json);
  let changed = false;

  for (const [original, blobUrl] of urlMap) {
    // http/https 両方に対応
    const escaped = original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const httpVariant = original.replace(/^https?:/, 'http:');
    const httpsVariant = original.replace(/^https?:/, 'https:');

    for (const variant of [httpVariant, httpsVariant]) {
      const varEscaped = variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (text.includes(variant)) {
        text = text.split(variant).join(blobUrl);
        changed = true;
      }
    }
  }

  return { updated: JSON.parse(text), changed };
}

async function main() {
  console.log(`=== fix-missing-images${DRY_RUN ? ' (dry-run)' : ''} ===\n`);

  const articlesClient = getContainerClient(articlesContainer);
  const imagesClient = getContainerClient(imagesContainer);

  // imagesコンテナの既存ファイル
  const existingImages = new Set<string>();
  for await (const item of imagesClient.listBlobsFlat()) {
    existingImages.add(item.name);
  }
  console.log(`images コンテナ既存: ${existingImages.size} 件`);

  // 全記事をスキャン：WP uploadのURLを収集
  type ArticleInfo = { name: string; data: Record<string, unknown> };
  const articles: ArticleInfo[] = [];
  const wpUrls = new Map<string, Set<string>>(); // url → Set<articleName>

  for await (const item of articlesClient.listBlobsFlat()) {
    if (!item.name.endsWith('.json')) continue;
    const buf = await articlesClient.getBlockBlobClient(item.name).downloadToBuffer();
    const data = JSON.parse(buf.toString()) as Record<string, unknown>;
    articles.push({ name: item.name, data });

    for (const url of extractWpImageUrls(data)) {
      if (!wpUrls.has(url)) wpUrls.set(url, new Set());
      wpUrls.get(url)!.add(item.name);
    }
  }

  console.log(`記事総数: ${articles.length} 件`);
  console.log(`WP upload URL: ${wpUrls.size} 件\n`);

  if (wpUrls.size === 0) {
    console.log('対応不要の画像はありません。');
    return;
  }

  // 各URLについて：ダウンロード→アップロード→URLマップ構築
  const urlToBlobUrl = new Map<string, string>();

  for (const [url, articleNames] of wpUrls) {
    const filename = urlToFilename(url);
    const blobUrl = `${BLOB_IMAGES_PREFIX}${encodeURIComponent(filename)}`;

    console.log(`📷 ${filename}`);
    console.log(`   元URL: ${url}`);
    console.log(`   参照記事: ${[...articleNames].map(n => n.replace('.json','')).join(', ')}`);

    if (existingImages.has(filename)) {
      console.log(`   → Blob済み ✅`);
      urlToBlobUrl.set(url, blobUrl);
      continue;
    }

    if (DRY_RUN) {
      console.log(`   → [dry-run] ダウンロード・アップロードをスキップ`);
      urlToBlobUrl.set(url, blobUrl);
      continue;
    }

    const buffer = await downloadImage(url);
    if (!buffer) continue;

    await imagesClient.getBlockBlobClient(filename).upload(buffer, buffer.length, {
      blobHTTPHeaders: { blobContentType: getMimeType(filename) },
    });
    console.log(`   → アップロード完了 ✅ (${buffer.length} bytes)`);
    urlToBlobUrl.set(url, blobUrl);
  }

  // 記事JSONのURL更新
  console.log('\n--- 記事JSON更新 ---');
  let updatedCount = 0;

  for (const { name, data } of articles) {
    const { updated, changed } = replaceUrlsInJson(data, urlToBlobUrl);
    if (!changed) continue;

    const slug = name.replace('.json', '');
    if (DRY_RUN) {
      console.log(`  [dry-run] 更新予定: ${slug}`);
    } else {
      const body = JSON.stringify(updated, null, 2);
      const buf = Buffer.from(body, 'utf-8');
      await articlesClient.getBlockBlobClient(name).upload(buf, buf.length, {
        blobHTTPHeaders: { blobContentType: 'application/json' },
      });
      console.log(`  ✅ 更新: ${slug}`);
    }
    updatedCount++;
  }

  console.log(`\n完了: 画像 ${urlToBlobUrl.size} 件, 記事更新 ${updatedCount} 件`);
}

main().catch(console.error);
