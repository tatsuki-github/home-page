/**
 * audit-images.ts
 *
 * Blob上の全記事JSONをスキャンし、参照されている画像URLを分類する。
 * - blob.core.windows.net → 既にBlobにある
 * - fabpro.jp/wp-content/uploads → ダウンロード要
 * - /images/... → ローカルパス（Blobに存在するか確認）
 * - その他外部URL
 *
 * Usage: npx tsx scripts/audit-images.ts
 */
import 'dotenv/config';
import { BlobServiceClient } from '@azure/storage-blob';

const account = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
const key = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
const articlesContainer = process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles';
const imagesContainer = process.env.AZURE_CONTAINER_NAME || 'images';

function getClient() {
  const conn = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  return BlobServiceClient.fromConnectionString(conn);
}

function extractImageUrls(json: Record<string, unknown>): string[] {
  const urls = new Set<string>();

  // thumbnail
  if (typeof json.thumbnail === 'string' && json.thumbnail) {
    urls.add(json.thumbnail);
  }

  // content (markdown) と htmlContent から画像を抽出
  for (const field of ['content', 'htmlContent'] as const) {
    const text = typeof json[field] === 'string' ? (json[field] as string) : '';

    // Markdown: ![alt](url)
    for (const m of text.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)]+)\)/g)) urls.add(m[1]);
    // HTML: src="url"
    for (const m of text.matchAll(/src=["'](https?:\/\/[^"']+)["']/g)) urls.add(m[1]);
    // /images/... ローカルパス
    for (const m of text.matchAll(/!\[[^\]]*\]\((\/images\/[^)]+)\)/g)) urls.add(m[1]);
    for (const m of text.matchAll(/src=["'](\/images\/[^"']+)["']/g)) urls.add(m[1]);
    // 裸のURL行
    for (const m of text.matchAll(/^(https?:\/\/[^\s)]+)/gm)) {
      if (/\.(jpe?g|png|gif|webp|svg)(\?.*)?$/i.test(m[1]) || m[1].includes('/wp-content/uploads/')) {
        urls.add(m[1]);
      }
    }
  }

  return [...urls];
}

async function main() {
  const blobClient = getClient();
  const articlesClient = blobClient.getContainerClient(articlesContainer);
  const imagesClient = blobClient.getContainerClient(imagesContainer);

  // imagesコンテナの既存ファイル一覧
  console.log('images コンテナを取得中...');
  const existingImages = new Set<string>();
  for await (const item of imagesClient.listBlobsFlat()) {
    existingImages.add(item.name);
  }
  console.log(`  既存画像: ${existingImages.size} 件\n`);

  // 全記事をスキャン
  console.log('記事を読み込み中...');
  const wpUploads: Map<string, string[]> = new Map(); // url → [article slug]
  const localPaths: Map<string, string[]> = new Map(); // /images/foo → [article slug]
  const blobUrls: Set<string> = new Set();
  const otherUrls: Set<string> = new Set();

  for await (const item of articlesClient.listBlobsFlat()) {
    if (!item.name.endsWith('.json')) continue;
    const slug = item.name.replace('.json', '');
    const buf = await articlesClient.getBlockBlobClient(item.name).downloadToBuffer();
    const data = JSON.parse(buf.toString()) as Record<string, unknown>;
    const urls = extractImageUrls(data);

    for (const url of urls) {
      if (url.includes('blob.core.windows.net')) {
        blobUrls.add(url);
      } else if (url.includes('fabpro.jp/wp-content/uploads/') || (url.startsWith('http') && url.includes('/wp-content/uploads/'))) {
        if (!wpUploads.has(url)) wpUploads.set(url, []);
        wpUploads.get(url)!.push(slug);
      } else if (url.startsWith('/images/')) {
        if (!localPaths.has(url)) localPaths.set(url, []);
        localPaths.get(url)!.push(slug);
      } else {
        otherUrls.add(url);
      }
    }
  }

  console.log(`\n=== 画像URL分類 ===`);
  console.log(`Blob済み: ${blobUrls.size} 件`);
  console.log(`WordPress uploads (要DL): ${wpUploads.size} 件`);
  console.log(`ローカルパス (/images/): ${localPaths.size} 件`);
  console.log(`その他外部URL: ${otherUrls.size} 件`);

  if (wpUploads.size > 0) {
    console.log('\n--- WordPress uploads ---');
    for (const [url, slugs] of wpUploads) {
      console.log(`  ${url}`);
      console.log(`    → ${slugs.join(', ')}`);
    }
  }

  if (localPaths.size > 0) {
    console.log('\n--- ローカルパス (/images/) ---');
    for (const [path, slugs] of localPaths) {
      const filename = path.replace('/images/', '');
      const inBlob = existingImages.has(filename);
      console.log(`  ${path}  [Blob: ${inBlob ? '✅' : '❌'}]`);
      if (!inBlob) console.log(`    → ${slugs.join(', ')}`);
    }
  }

  if (otherUrls.size > 0) {
    console.log('\n--- その他外部URL ---');
    for (const url of otherUrls) console.log(`  ${url}`);
  }
}

main().catch(console.error);
