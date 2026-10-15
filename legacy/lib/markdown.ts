import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
import remarkGfm from 'remark-gfm';
import externalLinks from 'remark-external-links';
import { visit } from 'unist-util-visit';
import type { Root, Link, Image } from 'mdast';
import { Post, PostMetadata } from '@/types/post';

function normalizeImageUrlsInContent(markdown: string): string {
  let result = markdown;

  // Convert bare image URLs into markdown image syntax
  result = result.replace(
    /^(https?:\/\/[^\s]+\.(?:png|jpe?g|gif|webp|svg))(\s*)$/gim,
    '![]($1)$2'
  );

  return result;
}

// カスタムremarkプラグイン: リンクと画像にタイトル属性を追加
function remarkLinkTitle() {
  return function transformer(tree: Root) {
    // リンクノードを処理
    visit(tree, 'link', (node: Link) => {
      // リンクにタイトル属性がない場合、リンクテキストをタイトルとして使用
      if (!node.title && node.children && node.children.length > 0) {
        const text = node.children
          .filter((child) => child.type === 'text')
          .map((child: any) => child.value)
          .join('');
        if (text) {
          node.title = text;
        }
      }
    });
    
    // 画像ノードを処理
    visit(tree, 'image', (node: Image) => {
      // 画像にタイトル属性がない場合、altテキストをタイトルとして使用
      if (!node.title && node.alt) {
        node.title = node.alt;
      }
    });
  };
}

// remark plugin to set all links to open in a new tab with safe rel attrs
function remarkTargetBlankAll() {
  return function transformer(tree: Root) {
    visit(tree, 'link', (node: Link) => {
      const url = (node.url || '').toString();
      // Only set target for external links (http(s) or protocol-relative)
      if (!/^https?:\/\//i.test(url) && !/^\/\//.test(url)) {
        return;
      }

      // ensure data and hProperties exist for rehype-html output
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

export function parseMarkdown(content: string): { metadata: PostMetadata; content: string } {
  let data: any = {};
  let markdownContent: string = content;

  try {
    const parsed = matter(content);
    data = parsed.data || {};
    markdownContent = parsed.content || '';
  } catch (err) {
    // YAML parse error (malformed frontmatter). Fallback: strip leading frontmatter block if present and continue with defaults.
    try {
      const trimmed = content.trimStart();
      if (trimmed.startsWith('---')) {
        const parts = trimmed.split(/^---\s*$/m);
        // parts[0] is empty before first ---, parts[1] is frontmatter, parts[2+] is rest
        if (parts.length >= 3) {
          markdownContent = parts.slice(2).join('---').trim();
        } else {
          // couldn't split, use whole content as markdown
          markdownContent = content;
        }
      } else {
        markdownContent = content;
      }
    } catch (e) {
      markdownContent = content;
    }
    console.warn('parseMarkdown: failed to parse frontmatter YAML, falling back to defaults.', err);
    data = {};
  }

  // dateを文字列に変換（gray-matterがDateオブジェクトとして解析する場合があるため）
  let dateString: string;
  if (data.date instanceof Date) {
    // Dateオブジェクトの場合はISO形式の文字列に変換
    dateString = data.date.toISOString().split('T')[0];
  } else if (typeof data.date === 'string') {
    // 文字列の場合はそのまま使用
    dateString = data.date;
  } else {
    // デフォルト値
    dateString = new Date().toISOString().split('T')[0];
  }

  const metadata: PostMetadata = {
    title: data.title || '',
    date: dateString,
    excerpt: data.excerpt || '',
    slug: data.slug || '',
    category: data.category || undefined,
    tags: Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : undefined,
    thumbnail: data.thumbnail || undefined,
    hasAsukiSticker: data.hasAsukiSticker || false,
    published: data.published !== undefined ? Boolean(data.published) : undefined,
  };

  return {
    metadata,
    content: normalizeImageUrlsInContent(markdownContent.trim()),
  };
}

export async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark()
    .use(remarkGfm) // GFMサポート（表を含む）
    // @ts-ignore - remarkプラグインの型定義の不一致を回避
    // keep existing external-links behaviour for safety, then force all links
    .use(externalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] })
    // set target/rel on all links (including internal)
    .use(remarkTargetBlankAll)
    // @ts-ignore - remarkプラグインの型定義の不一致を回避
    .use(remarkLinkTitle)
    .use(html)
    .process(markdown);
  return result.toString();
}

export function createMarkdownContent(metadata: PostMetadata, content: string): string {
  // YAMLの値をエスケープ（改行や特殊文字を処理）
  const escapeYamlValue = (value: string): string => {
    // 改行、コロン、引用符、角括弧などYAMLで特別扱いされる文字が含まれる場合は引用符で囲む
    if (
      value.includes('\n') ||
      value.includes(':') ||
      value.includes('"') ||
      value.includes("'") ||
      value.includes('[') ||
      value.includes(']') ||
      value.includes('{') ||
      value.includes('}')
    ) {
      return `"${value.replace(/"/g, '\\"')}"`;
    }
    return value;
  };

  const title = escapeYamlValue(metadata.title);
  const excerpt = metadata.excerpt ? escapeYamlValue(metadata.excerpt) : '';
  
  const category = metadata.category ? `category: ${metadata.category}` : '';
  const tags = metadata.tags && metadata.tags.length > 0 
    ? `tags: [${metadata.tags.map(t => `"${t}"`).join(', ')}]` 
    : '';
  const thumbnail = metadata.thumbnail ? `thumbnail: ${metadata.thumbnail}` : '';
  const hasAsukiSticker = metadata.hasAsukiSticker ? `hasAsukiSticker: true` : '';
  const publishedLine = metadata.published !== undefined ? `published: ${metadata.published}` : '';

  const frontmatter = `---
title: ${title}
date: ${metadata.date}
${excerpt ? `excerpt: ${excerpt}` : ''}
slug: ${metadata.slug}
${category ? `${category}\n` : ''}${tags ? `${tags}\n` : ''}${thumbnail ? `${thumbnail}\n` : ''}${hasAsukiSticker ? `${hasAsukiSticker}\n` : ''}${publishedLine ? `${publishedLine}\n` : ''}---

${content}`;

  return frontmatter;
}
