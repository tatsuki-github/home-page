/**
 * find-similar-slugs.ts
 *
 * スラグを正規化（ハイフン・アンダースコア・数字を統一）して
 * 類似スラグペアを検出し、タイトルと内容の先頭100文字を表示する。
 *
 * Usage: npx tsx scripts/find-similar-slugs.ts
 */
import 'dotenv/config';
import { BlobServiceClient } from '@azure/storage-blob';

const account = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
const key = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
const articlesContainer = process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles';

function normalize(slug: string): string {
  return slug
    .toLowerCase()
    .replace(/[-_]/g, '')   // ハイフン・アンダースコア除去
    .replace(/\s+/g, '');   // スペース除去
}

async function main() {
  const conn = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  const client = BlobServiceClient.fromConnectionString(conn).getContainerClient(articlesContainer);

  type Article = { slug: string; title: string; date: string; contentSnippet: string };
  const articles: Article[] = [];

  for await (const item of client.listBlobsFlat()) {
    if (!item.name.endsWith('.json')) continue;
    const buf = await client.getBlockBlobClient(item.name).downloadToBuffer();
    const data = JSON.parse(buf.toString());
    articles.push({
      slug: item.name.replace('.json', ''),
      title: (data.title || '').trim(),
      date: data.date || '',
      contentSnippet: (data.content || '').replace(/\s+/g, ' ').slice(0, 120),
    });
  }

  console.log(`記事総数: ${articles.length} 件\n`);

  // 1. 正規化スラグでグループ化
  const byNorm = new Map<string, Article[]>();
  for (const a of articles) {
    const n = normalize(a.slug);
    if (!byNorm.has(n)) byNorm.set(n, []);
    byNorm.get(n)!.push(a);
  }

  let found = 0;
  console.log('=== 類似スラグ ===');
  for (const [norm, group] of byNorm) {
    if (group.length < 2) continue;
    found++;
    console.log(`\n[正規化: ${norm}]`);
    for (const a of group) {
      console.log(`  slug : ${a.slug}`);
      console.log(`  title: ${a.title}`);
      console.log(`  date : ${a.date}`);
      console.log(`  body : ${a.contentSnippet}`);
    }
  }

  // 2. タイトル完全一致でもチェック
  const byTitle = new Map<string, Article[]>();
  for (const a of articles) {
    const t = a.title.trim();
    if (!byTitle.has(t)) byTitle.set(t, []);
    byTitle.get(t)!.push(a);
  }

  console.log('\n=== タイトル重複 ===');
  let titleDups = 0;
  for (const [title, group] of byTitle) {
    if (group.length < 2) continue;
    // 既に類似スラグで表示済みのものはスキップ
    const norms = new Set(group.map(a => normalize(a.slug)));
    if (norms.size === 1) continue; // 全部同じ正規化スラグなら上で表示済み
    titleDups++;
    console.log(`\n[タイトル: ${title}]`);
    for (const a of group) {
      console.log(`  slug : ${a.slug}`);
      console.log(`  date : ${a.date}`);
    }
  }

  if (found === 0 && titleDups === 0) console.log('重複なし');
  else console.log(`\n合計: 類似スラグ ${found} グループ, タイトル重複 ${titleDups} グループ`);
}

main().catch(console.error);
