import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { XMLParser } from 'fast-xml-parser';
import TurndownService from 'turndown';

interface WordPressPost {
  title: string;
  link: string;
  pubDate: string;
  'content:encoded'?: string;
  'excerpt:encoded'?: string;
  'wp:post_id': string;
  'wp:post_date': string;
  'wp:post_name': string;
  'wp:status': string;
  'wp:post_type': string;
  'wp:attachment_url'?: string;
  category?: Array<{ '@_domain': string; '@_nicename': string; '#text': string }>;
  'wp:postmeta'?: Array<{
    'wp:meta_key': string;
    'wp:meta_value': string;
  }>;
}

interface Attachment {
  'wp:post_id': string;
  'wp:attachment_url'?: string;
  title: string;
}

interface ParsedPost {
  title: string;
  date: string;
  slug: string;
  content: string;
  excerpt?: string;
  category?: 'race' | 'stadium' | 'training' | 'article';
  tags: string[];
  thumbnail?: string;
  hasAsukiSticker: boolean;
}

// WordPressカテゴリ名からNext.jsカテゴリへのマッピング
const categoryMapping: Record<string, 'race' | 'stadium' | 'training' | 'article'> = {
  'race': 'race',
  '大会情報': 'race',
  'stadium': 'stadium',
  '競技場情報': 'stadium',
  'training': 'training',
  '練習場所': 'training',
  'article': 'article',
  '記事': 'article',
};

function extractCategory(categories: Array<{ '@_domain': string; '@_nicename': string; '#text': string }> | undefined): 'race' | 'stadium' | 'training' | 'article' | undefined {
  if (!categories) return undefined;
  
  const category = categories.find(cat => cat['@_domain'] === 'category');
  if (!category) return undefined;
  
  const nicename = category['@_nicename'];
  const text = category['#text'];
  
  return categoryMapping[nicename] || categoryMapping[text] || undefined;
}

function extractTags(categories: Array<{ '@_domain': string; '@_nicename': string; '#text': string }> | undefined): string[] {
  if (!categories) return [];
  
  return categories
    .filter(cat => cat['@_domain'] === 'post_tag')
    .map(cat => cat['#text'] || cat['@_nicename']);
}

function extractThumbnail(post: WordPressPost, attachments: Map<string, Attachment>): string | undefined {
  const thumbnailId = post['wp:postmeta']?.find(meta => meta['wp:meta_key'] === '_thumbnail_id')?.['wp:meta_value'];
  if (!thumbnailId) return undefined;
  
  const attachment = attachments.get(thumbnailId);
  if (!attachment || !attachment['wp:attachment_url']) return undefined;
  
  return attachment['wp:attachment_url'];
}

function hasAsukiSticker(tags: string[]): boolean {
  return tags.some(tag => tag === 'asuki' || tag === 'あすきのイチオシ');
}

function convertHtmlToMarkdown(html: string): string {
  const turndownService = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
  });
  
  // Gutenbergブロックコメントを削除
  let cleanedHtml = html.replace(/<!--\s*wp:[^>]*-->/g, '');
  cleanedHtml = cleanedHtml.replace(/<!--\s*\/wp:[^>]*-->/g, '');
  
  // WordPressのspacerブロックを空行に変換
  cleanedHtml = cleanedHtml.replace(/<div[^>]*class="wp-block-spacer"[^>]*>.*?<\/div>/g, '\n\n');
  
  // WordPressの画像ブロックをMarkdown形式に変換
  cleanedHtml = cleanedHtml.replace(/<figure[^>]*class="wp-block-image[^"]*"[^>]*><img[^>]*src="([^"]*)"[^>]*\/?><\/figure>/g, '![]($1)');
  
  // 画像タグをMarkdown形式に変換
  cleanedHtml = cleanedHtml.replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*\/?>/g, '![$2]($1)');
  cleanedHtml = cleanedHtml.replace(/<img[^>]*src="([^"]*)"[^>]*\/?>/g, '![]($1)');
  
  // リンクをMarkdown形式に変換
  cleanedHtml = cleanedHtml.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, '[$2]($1)');
  
  // HTMLタグを削除（Turndownが処理する前に不要なタグを削除）
  cleanedHtml = cleanedHtml.replace(/<div[^>]*>/g, '');
  cleanedHtml = cleanedHtml.replace(/<\/div>/g, '');
  
  let markdown = turndownService.turndown(cleanedHtml);
  
  // 余分な空行を整理
  markdown = markdown.replace(/\n{3,}/g, '\n\n');
  
  return markdown.trim();
}

function generateFrontmatter(post: ParsedPost): string {
  const frontmatter: Record<string, any> = {
    title: post.title,
    date: post.date,
    slug: post.slug,
  };
  
  if (post.excerpt) {
    frontmatter.excerpt = post.excerpt;
  }
  
  if (post.category) {
    frontmatter.category = post.category;
  }
  
  if (post.tags.length > 0) {
    frontmatter.tags = post.tags;
  }
  
  if (post.thumbnail) {
    frontmatter.thumbnail = post.thumbnail;
  }
  
  if (post.hasAsukiSticker) {
    frontmatter.hasAsukiSticker = true;
  }
  
  const yamlLines = ['---'];
  for (const [key, value] of Object.entries(frontmatter)) {
    if (Array.isArray(value)) {
      yamlLines.push(`${key}: [${value.map(v => `"${v}"`).join(', ')}]`);
    } else if (typeof value === 'string') {
      // YAMLの特殊文字をエスケープ
      const escapedValue = value.includes(':') || value.includes('"') || value.includes("'") || value.includes('\n')
        ? `"${value.replace(/"/g, '\\"')}"`
        : value;
      yamlLines.push(`${key}: ${escapedValue}`);
    } else {
      yamlLines.push(`${key}: ${value}`);
    }
  }
  yamlLines.push('---');
  
  return yamlLines.join('\n');
}

function parseWordPressXML(xmlPath: string): { posts: WordPressPost[]; attachments: Map<string, Attachment> } {
  console.log(`Reading XML file: ${xmlPath}`);
  const xmlContent = readFileSync(xmlPath, 'utf-8');
  
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    textNodeName: '#text',
    parseAttributeValue: true,
    trimValues: true,
  });
  
  console.log('Parsing XML...');
  const result = parser.parse(xmlContent);
  
  const channel = result.rss?.channel;
  if (!channel) {
    throw new Error('Invalid XML structure: channel not found');
  }
  
  const items: WordPressPost[] = Array.isArray(channel.item) ? channel.item : channel.item ? [channel.item] : [];
  const attachments = new Map<string, Attachment>();
  
  // アタッチメントをマップに格納
  for (const item of items) {
    if (item['wp:post_type'] === 'attachment' && item['wp:attachment_url']) {
      attachments.set(item['wp:post_id'], item as unknown as Attachment);
    }
  }
  
  // 投稿のみを抽出
  const posts = items.filter(
    (item: WordPressPost) =>
      item['wp:post_type'] === 'post' && item['wp:status'] === 'publish'
  );
  
  console.log(`Found ${posts.length} published posts`);
  console.log(`Found ${attachments.size} attachments`);
  
  return { posts, attachments };
}

function convertPostToMarkdown(post: WordPressPost, attachments: Map<string, Attachment>): ParsedPost | null {
  try {
    const title = post.title || '';
    const postDate = post['wp:post_date'] || post.pubDate || '';
    const date = postDate.split(' ')[0]; // YYYY-MM-DD形式に変換
    let slug = post['wp:post_name'] || '';
    // URLエンコードされたslugをデコード
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // デコードに失敗した場合はそのまま使用
    }
    const content = post['content:encoded'] || '';
    const excerpt = post['excerpt:encoded'] || undefined;
    
    const categories = Array.isArray(post.category) ? post.category : post.category ? [post.category] : [];
    const category = extractCategory(categories);
    const tags = extractTags(categories);
    const thumbnail = extractThumbnail(post, attachments);
    const hasAsukiStickerFlag = hasAsukiSticker(tags);
    
    if (!title || !slug || !date) {
      console.warn(`Skipping post with missing required fields: ${post['wp:post_id']}`);
      return null;
    }
    
    return {
      title,
      date,
      slug,
      content,
      excerpt,
      category,
      tags,
      thumbnail,
      hasAsukiSticker: hasAsukiStickerFlag,
    };
  } catch (error) {
    console.error(`Error converting post ${post['wp:post_id']}:`, error);
    return null;
  }
}

function saveMarkdownFile(post: ParsedPost, outputDir: string): void {
  const markdownContent = convertHtmlToMarkdown(post.content);
  const frontmatter = generateFrontmatter(post);
  const fullContent = `${frontmatter}\n\n${markdownContent}\n`;
  
  const filename = `${post.slug}.md`;
  const filepath = join(outputDir, filename);
  
  writeFileSync(filepath, fullContent, 'utf-8');
  console.log(`Saved: ${filename}`);
}

function main() {
  const xmlPath = join(process.cwd(), 'temp', 'fabprojp.WordPress.2026-01-24.xml');
  const outputDir = join(process.cwd(), 'content', 'posts');
  
  // 出力ディレクトリを作成
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  
  try {
    // XMLを解析
    const { posts, attachments } = parseWordPressXML(xmlPath);
    
    // 各投稿を変換
    let successCount = 0;
    let errorCount = 0;
    
    for (const post of posts) {
      const parsedPost = convertPostToMarkdown(post, attachments);
      if (parsedPost) {
        try {
          saveMarkdownFile(parsedPost, outputDir);
          successCount++;
        } catch (error) {
          console.error(`Error saving post ${parsedPost.slug}:`, error);
          errorCount++;
        }
      } else {
        errorCount++;
      }
    }
    
    console.log(`\nMigration completed!`);
    console.log(`Success: ${successCount} posts`);
    console.log(`Errors: ${errorCount} posts`);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

main();