/**
 * Second pass fix script for remaining fabpro.jp URLs and edge cases
 * 
 * Usage:
 *   npx tsx scripts/fix-post-content-pass2.ts          # dry-run
 *   npx tsx scripts/fix-post-content-pass2.ts --apply   # apply
 */

import { readdir, readFile, writeFile } from 'fs/promises';
import path from 'path';
import { remark } from 'remark';
import html from 'remark-html';
import remarkGfm from 'remark-gfm';
import externalLinks from 'remark-external-links';
import { visit } from 'unist-util-visit';
import type { Root, Link, Image } from 'mdast';

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');
const DRY_RUN = !process.argv.includes('--apply');
const URL_MAPPING_PATH = path.join(process.cwd(), 'scripts', 'url-mapping.json');

// ---------- remark plugins ----------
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

async function main() {
  console.log(DRY_RUN ? '🔍 DRY RUN MODE\n' : '✏️  APPLYING CHANGES\n');

  // Load URL mapping
  const urlMappingRaw = await readFile(URL_MAPPING_PATH, 'utf-8');
  const urlMapping: Record<string, string> = JSON.parse(urlMappingRaw);

  // Build normalized lookup (URL → slug)
  const normalizedMapping = new Map<string, string>();
  for (const [url, slug] of Object.entries(urlMapping)) {
    // Normalize: lowercase, remove trailing slash, replace encoded chars
    const normalized = url.toLowerCase().replace(/\/$/, '');
    normalizedMapping.set(normalized, String(slug));
  }

  function lookupSlug(url: string): string | undefined {
    const clean = url.replace(/\\_/g, '_').toLowerCase().replace(/\/$/, '');
    const rawSlug = normalizedMapping.get(clean);
    if (!rawSlug) return undefined;
    // The url-mapping has WordPress slugs with underscores, 
    // but our actual post slugs use hyphens
    return rawSlug.replace(/_/g, '-');
  }

  const files = await readdir(POSTS_DIR);
  const jsonFiles = files.filter((f) => f.endsWith('.json'));

  let totalFixed = 0;
  let totalChanges = 0;

  for (const file of jsonFiles) {
    const filePath = path.join(POSTS_DIR, file);
    const raw = await readFile(filePath, 'utf-8');
    
    let post: any;
    try {
      post = JSON.parse(raw);
    } catch (err) {
      continue;
    }

    if (!post.content) continue;

    const changes: string[] = [];
    let content = post.content;

    // === Fix 1: Complex nested escaped bracket patterns ===
    // Pattern like: \\[**\\[前回はこちら\\]** **vo.9-1 ...**\\](https://fabpro.jp/...)
    // This is a double-escaped nested bracket with bold text and a fabpro URL
    const complexEscapedPattern = /\\+\[([^\n]*?)\\+\]\((https?:\/\/fabpro\.jp\/[^)]+)\)/g;
    let complexMatch;
    const complexReplacements: Array<{ original: string; replacement: string }> = [];
    
    while ((complexMatch = complexEscapedPattern.exec(content)) !== null) {
      const fullMatch = complexMatch[0];
      let text = complexMatch[1];
      const url = complexMatch[2];
      
      // Clean up the text: remove inner escaped brackets and bold markers
      text = text.replace(/\\+\[/g, '').replace(/\\+\]/g, '').replace(/\*\*/g, '').trim();
      
      const slug = lookupSlug(url);
      if (slug) {
        complexReplacements.push({
          original: fullMatch,
          replacement: `[${text}](/posts/${slug})`
        });
      } else {
        // Even if no slug mapping, fix the brackets
        complexReplacements.push({
          original: fullMatch,
          replacement: `[${text}](${url})`
        });
      }
    }
    
    for (const { original, replacement } of complexReplacements) {
      content = content.replace(original, replacement);
      changes.push(`Fixed complex escaped link → ${replacement}`);
    }

    // === Fix 1b: Remaining escaped bracket patterns ===
    // Pattern: \\[text\\](url) - double-escaped brackets
    const doubleEscapedLink = /\\\\?\[([^\\\]]*(?:\*\*[^\\\]]*\*\*[^\\\]]*)*?)\\\\?\]\(([^)]+)\)/g;
    if (doubleEscapedLink.test(content)) {
      doubleEscapedLink.lastIndex = 0;
      const matches = content.match(doubleEscapedLink) || [];
      content = content.replace(doubleEscapedLink, '[$1]($2)');
      if (matches.length > 0) {
        changes.push(`Fixed ${matches.length} remaining escaped bracket link(s)`);
      }
    }

    // === Fix 2: fabpro.jp URLs in markdown links [url](url) → [テキスト](/posts/slug) ===
    // Pattern: [http(s)://fabpro.jp/...](http(s)://fabpro.jp/...)
    const fabproLinkRegex = /\[https?:\/\/fabpro\.jp\/[^\]]+\]\((https?:\/\/fabpro\.jp\/[^)]+)\)/g;
    let fabMatch;
    const fabproReplacements: Array<{ original: string; replacement: string }> = [];
    
    while ((fabMatch = fabproLinkRegex.exec(content)) !== null) {
      const fullMatch = fabMatch[0];
      const url = fabMatch[1];
      const slug = lookupSlug(url);
      if (slug) {
        fabproReplacements.push({
          original: fullMatch,
          replacement: `[前回の記事はこちら](/posts/${slug})`
        });
      }
    }
    
    for (const { original, replacement } of fabproReplacements) {
      content = content.replace(original, replacement);
      changes.push(`Converted fabpro.jp link → ${replacement}`);
    }

    // === Fix 3: Remaining fabpro.jp URLs in any link context ===
    // Pattern: [any text](https://fabpro.jp/...) where URL is fabpro
    const fabproAnyLinkRegex = /\[([^\]]+)\]\((https?:\/\/fabpro\.jp\/[^)]+)\)/g;
    let fabAnyMatch;
    const fabproAnyReplacements: Array<{ original: string; replacement: string }> = [];
    
    while ((fabAnyMatch = fabproAnyLinkRegex.exec(content)) !== null) {
      const fullMatch = fabAnyMatch[0];
      const text = fabAnyMatch[1];
      const url = fabAnyMatch[2];
      const slug = lookupSlug(url);
      if (slug) {
        fabproAnyReplacements.push({
          original: fullMatch,
          replacement: `[${text}](/posts/${slug})`
        });
      }
    }
    
    for (const { original, replacement } of fabproAnyReplacements) {
      content = content.replace(original, replacement);
      changes.push(`Converted fabpro.jp link → ${replacement}`);
    }

    // === Fix 4: Bare internal paths (like /posts/22-10-01 on its own line) ===
    content = content.replace(
      /^(\/posts\/[^\s]+)$/gm,
      (match: string) => `[前の記事はこちら](${match})`
    );
    if (content !== post.content && !changes.some(c => c.includes('bare internal'))) {
      // Check if this specific fix happened
      const bareInternalRegex = /^\/posts\/[^\s]+$/gm;
      if (bareInternalRegex.test(post.content)) {
        changes.push('Wrapped bare internal path in markdown link');
      }
    }

    if (changes.length === 0) continue;

    totalFixed++;
    totalChanges += changes.length;

    console.log(`📝 ${file}:`);
    for (const change of changes) {
      console.log(`   - ${change}`);
    }

    if (!DRY_RUN) {
      post.content = content;
      const normalizedContent = normalizeImageUrlsInContent(content);
      post.htmlContent = await markdownToHtml(normalizedContent);
      await writeFile(filePath, JSON.stringify(post, null, 2), 'utf-8');
      console.log(`   ✅ Saved`);
    }
    console.log('');
  }

  console.log('─'.repeat(50));
  console.log(`\n${DRY_RUN ? '🔍' : '✅'} ${totalFixed} file(s) with ${totalChanges} change(s) ${DRY_RUN ? 'found' : 'applied'}.`);
  
  if (DRY_RUN && totalFixed > 0) {
    console.log('\nRun with --apply to save changes:');
    console.log('  npx tsx scripts/fix-post-content-pass2.ts --apply');
  }
}

main().catch(console.error);
