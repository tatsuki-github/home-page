/**
 * find-content-duplicates.ts
 *
 * contentフィールドを正規化してハッシュ化し、内容が同一の記事を検出。
 * Usage: npx tsx scripts/find-content-duplicates.ts
 */
import 'dotenv/config';
import { createHash } from 'crypto';
import { BlobServiceClient } from '@azure/storage-blob';

const account = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
const key = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
const articlesContainer = process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles';

function fingerprint(text: string): string {
  // 空白・改行を正規化してハッシュ化
  const normalized = text.replace(/\s+/g, ' ').trim();
  return createHash('md5').update(normalized).digest('hex');
}

async function main() {
  const conn = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  const client = BlobServiceClient.fromConnectionString(conn).getContainerClient(articlesContainer);

  type Article = {
    slug: string;
    title: string;
    date: string;
    category: string;
    contentHash: string;
    contentLen: number;
    contentSnippet: string;
  };

  const articles: Article[] = [];

  for await (const item of client.listBlobsFlat()) {
    if (!item.name.endsWith('.json')) continue;
    const buf = await client.getBlockBlobClient(item.name).downloadToBuffer();
    const data = JSON.parse(buf.toString());
    const content = (data.content || '') as string;
    articles.push({
      slug: item.name.replace('.json', ''),
      title: (data.title || '').trim(),
      date: data.date || '',
      category: data.category || '?',
      contentHash: fingerprint(content),
      contentLen: content.length,
      contentSnippet: content.replace(/\s+/g, ' ').slice(0, 100),
    });
  }

  // contentハッシュでグループ化
  const byHash = new Map<string, Article[]>();
  for (const a of articles) {
    if (!byHash.has(a.contentHash)) byHash.set(a.contentHash, []);
    byHash.get(a.contentHash)!.push(a);
  }

  let found = 0;
  for (const [, group] of byHash) {
    if (group.length < 2) continue;
    // 空コンテンツは除外
    if (group[0].contentLen === 0) continue;
    found++;
    console.log(`\n[内容一致 (len=${group[0].contentLen})]`);
    for (const a of group) {
      console.log(`  slug    : ${a.slug}`);
      console.log(`  title   : ${a.title}`);
      console.log(`  date    : ${a.date}  category: ${a.category}`);
      console.log(`  snippet : ${a.contentSnippet}`);
    }
  }

  if (found === 0) console.log('内容が同一の重複記事はありません。');
  else console.log(`\n合計: ${found} グループで内容が重複`);
}

main().catch(console.error);
