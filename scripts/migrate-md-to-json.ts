/**
 * Migration script: Convert Markdown posts to JSON format
 *
 * Reads all .md files in content/posts, parses frontmatter + content,
 * converts Markdown→HTML, and writes .json files with the same slug.
 *
 * Usage:
 *   npx tsx scripts/migrate-md-to-json.ts
 *
 * After verifying the JSON files are correct, delete the .md originals:
 *   npx tsx scripts/migrate-md-to-json.ts --delete-md
 */

import { readdir, readFile, writeFile, unlink } from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
import remarkGfm from 'remark-gfm';
import externalLinks from 'remark-external-links';
import { visit } from 'unist-util-visit';
import type { Root, Link, Image } from 'mdast';

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');
const DELETE_MD = process.argv.includes('--delete-md');

// ---------- remark plugins (copied from lib/markdown.ts) ----------

function remarkLinkTitle() {
  return function transformer(tree: Root) {
    visit(tree, 'link', (node: Link) => {
      if (!node.title && node.children && node.children.length > 0) {
        const text = node.children
          .filter((child) => child.type === 'text')
          .map((child: any) => child.value)
          .join('');
        if (text) node.title = text;
      }
    });
    visit(tree, 'image', (node: Image) => {
      if (!node.title && node.alt) node.title = node.alt;
    });
  };
}

function remarkTargetBlankAll() {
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

function normalizeImageUrlsInContent(markdown: string): string {
  return markdown.replace(
    /^(https?:\/\/[^\s]+\.(?:png|jpe?g|gif|webp|svg))(\s*)$/gim,
    '![]($1)$2'
  );
}

async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark()
    .use(remarkGfm)
    // @ts-ignore
    .use(externalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] })
    .use(remarkTargetBlankAll)
    // @ts-ignore
    .use(remarkLinkTitle)
    .use(html)
    .process(markdown);
  return result.toString();
}

// ---------- main ----------

async function main() {
  const files = await readdir(POSTS_DIR);
  const mdFiles = files.filter((f) => f.endsWith('.md'));

  console.log(`Found ${mdFiles.length} markdown files to migrate.\n`);

  let success = 0;
  let skipped = 0;
  let failed = 0;

  for (const file of mdFiles) {
    const filePath = path.join(POSTS_DIR, file);
    const raw = await readFile(filePath, 'utf-8');

    try {
      // Parse frontmatter
      let data: Record<string, any> = {};
      let markdownContent = raw;
      try {
        const parsed = matter(raw);
        data = parsed.data || {};
        markdownContent = parsed.content || '';
      } catch {
        // Fallback: strip frontmatter block manually
        const trimmed = raw.trimStart();
        if (trimmed.startsWith('---')) {
          const parts = trimmed.split(/^---\s*$/m);
          if (parts.length >= 3) {
            markdownContent = parts.slice(2).join('---').trim();
          }
        }
      }

      // Normalize date
      let dateString: string;
      if (data.date instanceof Date) {
        dateString = data.date.toISOString().split('T')[0];
      } else if (typeof data.date === 'string') {
        dateString = data.date;
      } else {
        dateString = new Date().toISOString().split('T')[0];
      }

      // Build content
      const content = normalizeImageUrlsInContent(markdownContent.trim());

      // Convert to HTML
      const htmlContent = await markdownToHtml(content);

      // Determine slug (from frontmatter or filename) — always string
      const slug = String(data.slug || file.replace(/\.md$/, ''));

      // Build JSON object
      const jsonPost: Record<string, any> = {
        title: data.title || '',
        date: dateString,
        slug,
        excerpt: data.excerpt || '',
        ...(data.category ? { category: data.category } : {}),
        ...(data.tags ? { tags: Array.isArray(data.tags) ? data.tags : [data.tags] } : {}),
        ...(data.thumbnail ? { thumbnail: data.thumbnail } : {}),
        ...(data.hasAsukiSticker ? { hasAsukiSticker: true } : {}),
        ...(data.published !== undefined ? { published: Boolean(data.published) } : {}),
        content,
        htmlContent,
      };

      // Write JSON
      const jsonFileName = `${slug}.json`;
      const jsonFilePath = path.join(POSTS_DIR, jsonFileName);
      await writeFile(jsonFilePath, JSON.stringify(jsonPost, null, 2), 'utf-8');

      // Optionally delete the original .md
      if (DELETE_MD) {
        await unlink(filePath);
        console.log(`✅ ${file} → ${jsonFileName} (md deleted)`);
      } else {
        console.log(`✅ ${file} → ${jsonFileName}`);
      }
      success++;
    } catch (err) {
      console.error(`❌ ${file}: ${err}`);
      failed++;
    }
  }

  console.log(`\nDone! ✅ ${success} migrated, ⏭ ${skipped} skipped, ❌ ${failed} failed.`);
  if (!DELETE_MD && success > 0) {
    console.log('\nRun with --delete-md to remove the original .md files after verification.');
  }
}

main().catch(console.error);
