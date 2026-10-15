import 'dotenv/config';
import { BlobServiceClient } from '@azure/storage-blob';

const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const key = process.env.AZURE_STORAGE_ACCOUNT_KEY;
const container = process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles';

async function main() {
  if (!account || !key) throw new Error('Azure credentials not set');
  const connStr = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  const client = BlobServiceClient.fromConnectionString(connStr).getContainerClient(container);

  const posts: { slug: string; title: string; date: string }[] = [];
  for await (const item of client.listBlobsFlat()) {
    if (!item.name.endsWith('.json')) continue;
    const buf = await client.getBlockBlobClient(item.name).downloadToBuffer();
    const data = JSON.parse(buf.toString());
    posts.push({ slug: item.name.replace('.json', ''), title: data.title || '', date: data.date || '' });
  }

  const byTitle = new Map<string, typeof posts>();
  for (const p of posts) {
    const k = p.title.trim();
    if (!byTitle.has(k)) byTitle.set(k, []);
    byTitle.get(k)!.push(p);
  }

  let found = 0;
  for (const [title, group] of byTitle) {
    if (group.length > 1) {
      found++;
      console.log(`[重複] ${title}`);
      for (const p of group) console.log(`  slug=${p.slug}  date=${p.date}`);
    }
  }
  if (found === 0) console.log('重複なし');
  else console.log(`\n計 ${found} タイトルで重複あり`);
}

main().catch(console.error);
