/**
 * convert-tables-to-md.ts
 *
 * Blob上の記事JSONのうち、HTMLの<table>が含まれているものを
 * GFMマークダウン表に変換してアップロードする。
 *
 * Usage:
 *   npx tsx scripts/convert-tables-to-md.ts [--dry-run]
 */
import 'dotenv/config';
import { BlobServiceClient } from '@azure/storage-blob';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import html from 'remark-html';
import { visit } from 'unist-util-visit';
import type { Root, Link } from 'mdast';

const DRY_RUN = process.argv.includes('--dry-run');
const account = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
const key = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
const articlesContainer = process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles';

// ---------------------------------------------------------------------------
// HTML table → Markdown table
// ---------------------------------------------------------------------------
function cellText(tdHtml: string): string {
  return tdHtml
    .replace(/<[^>]+>/g, '')   // HTMLタグ除去
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\|/g, '\\|')     // パイプ文字エスケープ
    .trim();
}

function htmlTableToMd(tableHtml: string): string {
  const rows: string[][] = [];
  let isHeader = false;
  let headerRowIndex = -1;

  // thead内のtrをヘッダとして処理
  const theadMatch = tableHtml.match(/<thead[\s\S]*?>([\s\S]*?)<\/thead>/i);
  if (theadMatch) {
    const thRows = [...theadMatch[1].matchAll(/<tr[\s\S]*?>([\s\S]*?)<\/tr>/gi)];
    for (const trMatch of thRows) {
      const cells = [...trMatch[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)];
      if (cells.length) {
        rows.push(cells.map(c => cellText(c[1])));
        headerRowIndex = rows.length - 1;
      }
    }
  }

  // tbody内のtrをデータ行として処理
  const tbodyMatch = tableHtml.match(/<tbody[\s\S]*?>([\s\S]*?)<\/tbody>/i);
  if (tbodyMatch) {
    const tdRows = [...tbodyMatch[1].matchAll(/<tr[\s\S]*?>([\s\S]*?)<\/tr>/gi)];
    for (const trMatch of tdRows) {
      const cells = [...trMatch[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)];
      if (cells.length) {
        rows.push(cells.map(c => cellText(c[1])));
      }
    }
  }

  // thead/tbody なしの場合（単純なtable）
  if (rows.length === 0) {
    const allRows = [...tableHtml.matchAll(/<tr[\s\S]*?>([\s\S]*?)<\/tr>/gi)];
    for (let i = 0; i < allRows.length; i++) {
      const thCells = [...allRows[i][1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)];
      const tdCells = [...allRows[i][1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)];
      if (thCells.length) {
        rows.push(thCells.map(c => cellText(c[1])));
        headerRowIndex = rows.length - 1;
      } else if (tdCells.length) {
        rows.push(tdCells.map(c => cellText(c[1])));
      }
    }
  }

  if (rows.length === 0) return tableHtml; // 変換できない場合はそのまま

  // ヘッダ行がなければ最初の行をヘッダとする
  if (headerRowIndex < 0) headerRowIndex = 0;

  const colCount = Math.max(...rows.map(r => r.length));

  // 各行を同じ列数に揃える
  for (const row of rows) {
    while (row.length < colCount) row.push('');
  }

  const lines: string[] = [];
  for (let i = 0; i < rows.length; i++) {
    lines.push('| ' + rows[i].join(' | ') + ' |');
    if (i === headerRowIndex) {
      lines.push('|' + Array(colCount).fill('---|').join(''));
    }
  }

  return lines.join('\n');
}

// content (markdown) 内のHTMLテーブルを全てMD表に置換
function replaceHtmlTablesInMarkdown(content: string): string {
  return content.replace(/<table[\s\S]*?<\/table>/gi, (match) => {
    const md = htmlTableToMd(match);
    return '\n\n' + md + '\n\n';
  });
}

// ---------------------------------------------------------------------------
// Markdown → HTML
// ---------------------------------------------------------------------------
function remarkTargetBlank() {
  return function transformer(tree: Root) {
    visit(tree, 'link', (node: Link) => {
      const url = (node.url || '').toString();
      if (!/^https?:\/\//i.test(url)) return;
      // @ts-ignore
      node.data = node.data || {};
      // @ts-ignore
      node.data.hProperties = Object.assign({}, node.data.hProperties || {}, {
        target: '_blank', rel: 'noopener noreferrer',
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
// Main
// ---------------------------------------------------------------------------
async function main() {
  console.log(`=== convert-tables-to-md${DRY_RUN ? ' (dry-run)' : ''} ===\n`);

  const conn = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  const client = BlobServiceClient.fromConnectionString(conn).getContainerClient(articlesContainer);

  let converted = 0;
  let skipped = 0;

  for await (const item of client.listBlobsFlat()) {
    if (!item.name.endsWith('.json')) continue;

    const buf = await client.getBlockBlobClient(item.name).downloadToBuffer();
    const data = JSON.parse(buf.toString()) as Record<string, unknown>;

    const content = typeof data.content === 'string' ? data.content : '';
    const htmlContent = typeof data.htmlContent === 'string' ? data.htmlContent : '';

    // content または htmlContent に <table> があるか確認
    if (!/<table/i.test(content) && !/<table/i.test(htmlContent)) {
      skipped++;
      continue;
    }

    const slug = item.name.replace('.json', '');
    console.log(`変換: ${slug} — ${data.title}`);

    // contentのHTMLテーブルをMD表に変換
    const newContent = replaceHtmlTablesInMarkdown(content);

    // htmlContentを再レンダリング
    const newHtmlContent = await markdownToHtml(newContent);

    // 表が正しく変換されたか簡易確認
    const mdTableCount = (newContent.match(/^\|.*\|/gm) || []).length;
    const htmlTableCount = (newContent.match(/<table/gi) || []).length;
    console.log(`  MD行数: ${mdTableCount}, 残HTMLテーブル: ${htmlTableCount}`);

    if (DRY_RUN) {
      // dry-runの場合は変換後の表だけ表示
      const tables = newContent.match(/(\|.+\n)+/g) || [];
      for (const t of tables) {
        console.log('  ---');
        console.log(t.trim());
      }
      converted++;
      continue;
    }

    const updated = { ...data, content: newContent, htmlContent: newHtmlContent };
    const body = Buffer.from(JSON.stringify(updated, null, 2), 'utf-8');
    await client.getBlockBlobClient(item.name).upload(body, body.length, {
      blobHTTPHeaders: { blobContentType: 'application/json' },
    });
    console.log(`  ✅ アップロード完了`);
    converted++;
  }

  console.log(`\n完了: ${converted} 件変換, ${skipped} 件スキップ`);
}

main().catch(console.error);
