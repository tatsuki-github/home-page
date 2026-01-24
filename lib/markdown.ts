import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
import { Post, PostMetadata } from '@/types/post';

export function parseMarkdown(content: string): { metadata: PostMetadata; content: string } {
  const { data, content: markdownContent } = matter(content);
  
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
  };

  return {
    metadata,
    content: markdownContent.trim(),
  };
}

export async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark().use(html).process(markdown);
  return result.toString();
}

export function createMarkdownContent(metadata: PostMetadata, content: string): string {
  // YAMLの値をエスケープ（改行や特殊文字を処理）
  const escapeYamlValue = (value: string): string => {
    // 改行、コロン、引用符が含まれる場合は引用符で囲む
    if (value.includes('\n') || value.includes(':') || value.includes('"') || value.includes("'")) {
      return `"${value.replace(/"/g, '\\"')}"`;
    }
    return value;
  };

  const title = escapeYamlValue(metadata.title);
  const excerpt = metadata.excerpt ? escapeYamlValue(metadata.excerpt) : '';
  
  const frontmatter = `---
title: ${title}
date: ${metadata.date}
${excerpt ? `excerpt: ${excerpt}` : ''}
slug: ${metadata.slug}
---

${content}`;

  return frontmatter;
}
