/**
 * Fix script for post content issues:
 * 1. Fix escaped brackets: \[...\] → [...] in markdown links
 * 2. Fix escaped underscores: \_ → _ in URLs
 * 3. Fix broken image syntax: ![\] → ![]
 * 4. Remove hatena keyword links → plain text
 * 5. Convert old fabpro.jp URLs to internal links
 * 6. Wrap bare URLs in markdown link syntax
 * 7. Fix special nested bracket cases
 * 8. Regenerate htmlContent for all fixed posts
 *
 * Usage:
 *   npx tsx scripts/fix-post-content.ts          # dry-run (shows what would change)
 *   npx tsx scripts/fix-post-content.ts --apply   # apply changes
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

// ---------- URL mapping for fabpro.jp → internal slugs ----------

// Build mapping from the WordPress URL patterns to slugs
// These are the known fabpro.jp URLs that appear in posts but weren't converted
const FABPRO_URL_TO_SLUG: Record<string, string> = {
  // kiji-2303-042: marathon2302_02 → marathon2302-02
  'https://fabpro.jp/2023/03/02/marathon2302_02/': '/posts/marathon2302-02',
  'https://fabpro.jp/2023/03/02/marathon2302-02/': '/posts/marathon2302-02',
  // kiji-2303-04: marathon_2302_03 → marathon-2302-03
  'https://fabpro.jp/2023/03/03/marathon_2302_03/': '/posts/marathon-2302-03',
  'https://fabpro.jp/2023/03/03/marathon-2302-03/': '/posts/marathon-2302-03',
  // kiji-2212-2: multiple fabpro links
  'https://fabpro.jp/2022/11/14/22_11_ekiden/': '/posts/kiji-22-11-01',
  'https://fabpro.jp/2022/11/20/22_11_fukuokamarathon/': '/posts/kiji-22-11-02',
  'https://fabpro.jp/2022/11/28/22_11_jitsugyo_jyoshi_ekiden/': '/posts/kiji-22-11-01',
  // kiji-22-10-02: 
  'https://fabpro.jp/2022/10/13/22_10_01/': '/posts/22-10-01',
};

// ---------- remark plugins (same as lib/markdown.ts) ----------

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

// ---------- Fix functions ----------

interface FixResult {
  content: string;
  changes: string[];
}

function fixContent(content: string, filename: string): FixResult {
  const changes: string[] = [];
  let fixed = content;

  // === Fix 1: Broken image syntax ![\](url) → ![](url) ===
  const brokenImageRegex = /!\[\\?\\\]/g;
  if (brokenImageRegex.test(fixed)) {
    const count = (fixed.match(brokenImageRegex) || []).length;
    fixed = fixed.replace(/!\[\\?\\\]/g, '![]');
    changes.push(`Fixed ${count} broken image(s) ![\] → ![]`);
  }

  // === Fix 2: Remove hatena keyword links → plain text ===
  // Pattern: \[word\](http://d.hatena.ne.jp/keyword/...) or [word](http://d.hatena.ne.jp/keyword/...)
  const hatenaRegex = /\\?\[([^\]]+?)\\?\]\(https?:\/\/d\.hatena\.ne\.jp\/keyword\/[^)]+\)/g;
  if (hatenaRegex.test(fixed)) {
    hatenaRegex.lastIndex = 0;
    const count = (fixed.match(hatenaRegex) || []).length;
    fixed = fixed.replace(hatenaRegex, '$1');
    changes.push(`Removed ${count} hatena keyword link(s) → plain text`);
  }

  // === Fix 3: Convert fabpro.jp URLs to internal links ===
  // Handle escaped versions too: replace \_ with _ in fabpro URLs first for matching
  const fabproUrlRegex = /https?:\/\/fabpro\.jp\/\d{4}\/\d{2}\/\d{2}\/[^)\s\]]+/g;
  let fabproMatch;
  while ((fabproMatch = fabproUrlRegex.exec(fixed)) !== null) {
    let url = fabproMatch[0];
    // Unescape underscores for lookup
    const cleanUrl = url.replace(/\\_/g, '_');
    // Try exact match, then without trailing slash
    const slug = FABPRO_URL_TO_SLUG[cleanUrl] 
      || FABPRO_URL_TO_SLUG[cleanUrl.replace(/\/$/, '')]
      || FABPRO_URL_TO_SLUG[cleanUrl + '/'];
    
    if (slug) {
      fixed = fixed.replace(url, slug);
      changes.push(`Converted fabpro.jp URL → ${slug}`);
    }
  }

  // === Fix 4: Fix escaped brackets in markdown links ===
  // Pattern: \[text\](url) → [text](url)
  // Must be careful not to break actual escaped characters in non-link contexts
  
  // First fix the specific double-nested bracket issue in kiji-2208-02:
  // ⇨動画は\[\[こちら\](https://youtu.be/FvqvmM5MAAs)\]
  fixed = fixed.replace(
    /\\\[\\\[([^\]]+)\\\]\(([^)]+)\)\\\]/g,
    '[$1]($2)'
  );
  if (fixed !== content) {
    // Check if this specific pattern was applied
  }

  // Fix \[text\](url) pattern - escaped brackets around links
  // This regex handles: \[linktext\](url) 
  const escapedLinkRegex = /\\\[([^\\\]]*(?:\*\*[^\\\]]*\*\*[^\\\]]*)*)\\\]\(([^)]+)\)/g;
  if (escapedLinkRegex.test(fixed)) {
    escapedLinkRegex.lastIndex = 0;
    const matches = fixed.match(escapedLinkRegex) || [];
    fixed = fixed.replace(escapedLinkRegex, '[$1]($2)');
    changes.push(`Fixed ${matches.length} escaped bracket link(s) \\[...\\](...) → [...](...)`);
  }

  // Also handle the case: \[「text」\](/path) 
  const escapedLinkRegex2 = /\\\[([^\]]*)\\\]\(([^)]+)\)/g;
  if (escapedLinkRegex2.test(fixed)) {
    escapedLinkRegex2.lastIndex = 0;
    const matches = fixed.match(escapedLinkRegex2) || [];
    fixed = fixed.replace(escapedLinkRegex2, '[$1]($2)');
    if (matches.length > 0) {
      changes.push(`Fixed ${matches.length} more escaped bracket link(s)`);
    }
  }

  // === Fix 5: Fix escaped underscores in URLs ===
  // Only fix \_ inside URLs (inside parentheses of markdown links/images)
  // Pattern: [...](url_with\_escaped_underscores)
  const urlWithEscapedUnderscore = /(\[[^\]]*\]\([^)]*)\\_([^)]*\))/g;
  let escapeCount = 0;
  while (urlWithEscapedUnderscore.test(fixed)) {
    urlWithEscapedUnderscore.lastIndex = 0;
    fixed = fixed.replace(urlWithEscapedUnderscore, '$1_$2');
    escapeCount++;
    if (escapeCount > 20) break; // Safety limit for nested replacements
  }
  if (escapeCount > 0) {
    changes.push(`Fixed escaped underscores in ${escapeCount} URL(s)`);
  }

  // Also fix \_ in bare URLs (not in markdown link syntax)
  // Match bare URLs with \_ that are on their own line or inline
  const bareUrlEscapedUnderscore = /(https?:\/\/[^\s\)]*)\\_([^\s\)]*)/g;
  let bareEscapeCount = 0;
  while (bareUrlEscapedUnderscore.test(fixed)) {
    bareUrlEscapedUnderscore.lastIndex = 0;
    fixed = fixed.replace(bareUrlEscapedUnderscore, '$1_$2');
    bareEscapeCount++;
    if (bareEscapeCount > 30) break;
  }
  if (bareEscapeCount > 0) {
    changes.push(`Fixed escaped underscores in ${bareEscapeCount} bare URL(s)`);
  }

  // Also fix \_ in internal link paths like /posts/kiji\_2209\_02
  const internalEscapedUnderscore = /(\]\(\/[^)]*)\\_([^)]*\))/g;
  let internalEscapeCount = 0;
  while (internalEscapedUnderscore.test(fixed)) {
    internalEscapedUnderscore.lastIndex = 0;
    fixed = fixed.replace(internalEscapedUnderscore, '$1_$2');
    internalEscapeCount++;
    if (internalEscapeCount > 10) break;
  }
  if (internalEscapeCount > 0) {
    changes.push(`Fixed escaped underscores in ${internalEscapeCount} internal URL(s)`);
  }

  // === Fix 6: Wrap bare URLs in markdown link syntax ===
  // Match bare URLs that are NOT already inside markdown syntax
  // Be careful: don't wrap URLs that are already in ![](url) or [text](url)
  // Only wrap URLs that appear on their own line or with plain text before them
  
  // YouTube URLs → proper links
  fixed = fixed.replace(
    /^(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)[^\s]+)$/gm,
    (match: string) => `[${match}](${match})`
  );
  
  // Other bare URLs on their own line (not images, not already in markdown)
  // Check if there were youtube URL wraps
  const youtubeWraps = content.match(/^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)[^\s]+$/gm);
  if (youtubeWraps && youtubeWraps.length > 0) {
    changes.push(`Wrapped ${youtubeWraps.length} bare YouTube URL(s) in markdown links`);
  }

  // Wrap other bare URLs that appear at the start of a line 
  // but NOT image URLs (those get handled by normalizeImageUrlsInContent)
  const bareUrlLineRegex = /^(https?:\/\/[^\s]+)$/gm;
  const imageExtRegex = /\.(?:png|jpe?g|gif|webp|svg)$/i;
  const blobUrlRegex = /fukuokarunning\.blob\.core\.windows\.net/;
  
  fixed = fixed.replace(bareUrlLineRegex, (match: string) => {
    // Don't wrap if it's an image URL (handled separately)
    if (imageExtRegex.test(match) || blobUrlRegex.test(match)) return match;
    // Don't wrap if already in link syntax (shouldn't happen on bare line but just in case)
    return `[${match}](${match})`;
  });

  // Wrap bare URLs that appear after text like "HP：url" or "instagram：url"
  fixed = fixed.replace(
    /^((?:HP|hp|Instagram|instagram|Twitter|twitter|URL|url|ホームページ|サイト)(?:：|:)\s*)(https?:\/\/[^\s]+)$/gm,
    (match: string, prefix: string, url: string) => {
      // Check if already a markdown link
      if (url.startsWith('[')) return match;
      return `${prefix}[${url}](${url})`;
    }
  );

  // === Fix 7: Fix empty links ===
  // [詳細はこちら]() → remove or mark
  // (We'll leave these as-is since we don't know the correct URL)
  
  // === Fix 8: Fix the specific kiji-2303-042 pattern ===
  // \[**\[前回はこちら\]** **vo.8-3 ...** \](url) → [前回はこちら vo.8-3 ...](url)
  // This is already handled by the escaped bracket fixes above

  return { content: fixed, changes };
}

// ---------- main ----------

async function main() {
  console.log(DRY_RUN ? '🔍 DRY RUN MODE (use --apply to save changes)\n' : '✏️  APPLYING CHANGES\n');

  const files = await readdir(POSTS_DIR);
  const jsonFiles = files.filter((f) => f.endsWith('.json'));

  console.log(`Found ${jsonFiles.length} JSON post files.\n`);

  let totalFixed = 0;
  let totalChanges = 0;

  for (const file of jsonFiles) {
    const filePath = path.join(POSTS_DIR, file);
    const raw = await readFile(filePath, 'utf-8');
    
    let post: any;
    try {
      post = JSON.parse(raw);
    } catch (err) {
      console.error(`❌ Failed to parse ${file}: ${err}`);
      continue;
    }

    if (!post.content) {
      continue;
    }

    const { content: fixedContent, changes } = fixContent(post.content, file);

    if (changes.length === 0) {
      continue;
    }

    totalFixed++;
    totalChanges += changes.length;

    console.log(`📝 ${file}:`);
    for (const change of changes) {
      console.log(`   - ${change}`);
    }

    if (!DRY_RUN) {
      // Update content
      post.content = fixedContent;

      // Regenerate htmlContent
      const normalizedContent = normalizeImageUrlsInContent(fixedContent);
      post.htmlContent = await markdownToHtml(normalizedContent);

      // Write back
      await writeFile(filePath, JSON.stringify(post, null, 2), 'utf-8');
      console.log(`   ✅ Saved`);
    }

    console.log('');
  }

  console.log('─'.repeat(50));
  console.log(`\n${DRY_RUN ? '🔍' : '✅'} ${totalFixed} file(s) with ${totalChanges} change(s) ${DRY_RUN ? 'found' : 'applied'}.`);
  
  if (DRY_RUN && totalFixed > 0) {
    console.log('\nRun with --apply to save changes:');
    console.log('  npx tsx scripts/fix-post-content.ts --apply');
  }
}

main().catch(console.error);
