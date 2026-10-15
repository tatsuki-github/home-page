/**
 * delete-duplicate-underscores.ts
 *
 * ハイフン版とアンダースコア版の両方が存在する記事について、
 * アンダースコア版を削除する（ハイフン版を正とする）。
 *
 * Usage:
 *   npx tsx scripts/delete-duplicate-underscores.ts [--dry-run]
 */
import 'dotenv/config';
import { BlobServiceClient } from '@azure/storage-blob';

const DRY_RUN = process.argv.includes('--dry-run');
const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const key = process.env.AZURE_STORAGE_ACCOUNT_KEY;
const container = process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles';

async function main() {
  if (!account || !key) throw new Error('Azure credentials not set');
  const connStr = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  const client = BlobServiceClient.fromConnectionString(connStr).getContainerClient(container);

  const allSlugs = new Set<string>();
  for await (const item of client.listBlobsFlat()) {
    if (item.name.endsWith('.json')) {
      allSlugs.add(item.name.replace('.json', ''));
    }
  }

  // アンダースコア版スラグのうち、ハイフン版も存在するものを収集
  const toDelete: string[] = [];
  for (const slug of allSlugs) {
    if (!slug.includes('_')) continue;
    const hyphenSlug = slug.replace(/_/g, '-');
    if (allSlugs.has(hyphenSlug)) {
      toDelete.push(slug);
    }
  }

  if (toDelete.length === 0) {
    console.log('削除対象なし');
    return;
  }

  console.log(`削除対象: ${toDelete.length} 件${DRY_RUN ? ' (dry-run)' : ''}`);
  for (const slug of toDelete) {
    console.log(`  • ${slug}.json`);
    if (!DRY_RUN) {
      await client.getBlockBlobClient(`${slug}.json`).deleteIfExists();
    }
  }

  if (!DRY_RUN) console.log('\n✅ 削除完了');
}

main().catch(console.error);
