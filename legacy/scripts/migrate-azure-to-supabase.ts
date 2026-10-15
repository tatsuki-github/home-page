/**
 * Azure Blob の記事 JSON を Supabase Postgres `posts` に取り込む。
 * 画像は Azure Blob を継続利用するため、このスクリプトは画像移行を行わない。
 *
 * 使い方:
 *   npx tsx scripts/migrate-azure-to-supabase.ts
 *
 * 必要な環境変数: .env.local など（dotenv は自動読込）
 *   AZURE_STORAGE_ACCOUNT_NAME, AZURE_STORAGE_ACCOUNT_KEY
 *   AZURE_ARTICLES_CONTAINER_NAME (省略時 articles)
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */
import 'dotenv/config';
import { BlobServiceClient } from '@azure/storage-blob';
import { getSupabaseServiceClient } from '../lib/supabase/service';
import { config } from '../lib/config';

const POST_CATEGORY = new Set(['race', 'stadium', 'training', 'article']);

function getAzureClient() {
  const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const key = process.env.AZURE_STORAGE_ACCOUNT_KEY;
  if (!account || !key) {
    throw new Error('AZURE_STORAGE_ACCOUNT_NAME and AZURE_STORAGE_ACCOUNT_KEY are required');
  }
  const connectionString = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  return BlobServiceClient.fromConnectionString(connectionString);
}

type JsonPost = {
  title?: string;
  date?: string;
  slug?: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  thumbnail?: string;
  hasAsukiSticker?: boolean;
  published?: boolean;
  content?: string;
  htmlContent?: string;
};

function mapJsonToRow(
  j: JsonPost,
  transformUrl: (s: string) => string
): Record<string, unknown> {
  const content = (j.content || '').toString();
  const html = j.htmlContent != null ? transformUrl(String(j.htmlContent)) : null;
  const cat = j.category;
  return {
    slug: String(j.slug || ''),
    title: String(j.title || ''),
    post_date: (j.date || new Date().toISOString().split('T')[0]).slice(0, 10),
    excerpt: j.excerpt ?? null,
    category:
      cat && POST_CATEGORY.has(cat) ? cat : null,
    tags: Array.isArray(j.tags) ? j.tags : [],
    thumbnail: j.thumbnail ? transformUrl(String(j.thumbnail)) : null,
    has_asuki_sticker: j.hasAsukiSticker === true,
    published: typeof j.published === 'boolean' ? j.published : null,
    content: transformUrl(content),
    html_content: html,
  };
}

async function migratePosts(
  supabase: ReturnType<typeof getSupabaseServiceClient>
) {
  const azure = getAzureClient();
  const container = azure.getContainerClient(config.posts.articlesContainerName);
  const names: string[] = [];
  for await (const item of container.listBlobsFlat()) {
    if (item.name.endsWith('.json')) {
      names.push(item.name);
    }
  }
  console.log(`Found ${names.length} article JSON files in Azure`);

  for (const name of names) {
    const blob = container.getBlockBlobClient(name);
    const buf = await blob.downloadToBuffer();
    const raw = buf.toString('utf-8');
    let j: JsonPost;
    try {
      j = JSON.parse(raw) as JsonPost;
    } catch {
      console.warn(`Skip (invalid JSON): ${name}`);
      continue;
    }
    if (!j.slug) {
      console.warn(`Skip (no slug): ${name}`);
      continue;
    }
    const row = mapJsonToRow(j, (s) => s);
    const { error } = await supabase.from('posts').upsert(row, { onConflict: 'slug' });
    if (error) {
      console.error(`Failed to upsert ${j.slug}:`, error.message);
    } else {
      console.log(`OK: ${j.slug}`);
    }
  }
}

async function main() {
  if (process.argv.includes('--images')) {
    console.warn(
      '--images は廃止されました（画像は Azure Blob を継続利用）。記事JSONのみ移行します。'
    );
  }
  const supabase = getSupabaseServiceClient();
  await migratePosts(supabase);
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
