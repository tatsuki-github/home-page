import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { XMLParser } from 'fast-xml-parser';

interface WordPressPost {
  title: string;
  link: string;
  'wp:post_id': string;
  'wp:post_name': string;
  'wp:status': string;
  'wp:post_type': string;
}

interface UrlMapping {
  [url: string]: string; // URL -> slug
}

// URLを正規化する関数
function normalizeUrl(url: string): string {
  // http://とhttps://を統一（https://に統一）
  let normalized = url.replace(/^http:\/\//, 'https://');
  
  // 末尾のスラッシュを除去
  normalized = normalized.replace(/\/$/, '');
  
  // URLエンコードされた部分をデコードしてから再エンコード（一貫性のため）
  try {
    const decoded = decodeURIComponent(normalized);
    // パス部分のみを再エンコード
    const urlObj = new URL(decoded);
    normalized = urlObj.origin + urlObj.pathname + urlObj.search + urlObj.hash;
  } catch {
    // URL解析に失敗した場合はそのまま使用
  }
  
  return normalized;
}

function parseWordPressXML(xmlPath: string): WordPressPost[] {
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
  
  // 投稿のみを抽出（公開済みの投稿のみ）
  const posts = items.filter(
    (item: WordPressPost) =>
      item['wp:post_type'] === 'post' && item['wp:status'] === 'publish'
  );
  
  console.log(`Found ${posts.length} published posts`);
  
  return posts;
}

function createUrlMapping(posts: WordPressPost[]): UrlMapping {
  const mapping: UrlMapping = {};
  
  for (const post of posts) {
    const originalUrl = post.link;
    let slug = post['wp:post_name'] || '';
    
    // URLエンコードされたslugをデコード
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // デコードに失敗した場合はそのまま使用
    }
    
    if (!originalUrl || !slug) {
      console.warn(`Skipping post with missing URL or slug: ${post['wp:post_id']}`);
      continue;
    }
    
    // URLを正規化
    const normalizedUrl = normalizeUrl(originalUrl);
    
    // マッピングに追加（複数のURL形式に対応するため、元のURLと正規化されたURLの両方を追加）
    mapping[originalUrl] = slug;
    mapping[normalizedUrl] = slug;
    
    // http://とhttps://の両方のバージョンを追加
    if (originalUrl.startsWith('https://')) {
      const httpVersion = originalUrl.replace(/^https:\/\//, 'http://');
      mapping[httpVersion] = slug;
      mapping[normalizeUrl(httpVersion)] = slug;
    } else if (originalUrl.startsWith('http://')) {
      const httpsVersion = originalUrl.replace(/^http:\/\//, 'https://');
      mapping[httpsVersion] = slug;
      mapping[normalizeUrl(httpsVersion)] = slug;
    }
    
    // 末尾スラッシュあり/なしの両方のバージョンを追加
    if (!originalUrl.endsWith('/')) {
      mapping[originalUrl + '/'] = slug;
      mapping[normalizeUrl(originalUrl + '/')] = slug;
    } else {
      const withoutSlash = originalUrl.slice(0, -1);
      mapping[withoutSlash] = slug;
      mapping[normalizeUrl(withoutSlash)] = slug;
    }
  }
  
  return mapping;
}

function main() {
  const xmlPath = join(process.cwd(), 'temp', 'fabprojp.WordPress.2026-01-24.xml');
  const outputPath = join(process.cwd(), 'scripts', 'url-mapping.json');
  
  try {
    // XMLを解析
    const posts = parseWordPressXML(xmlPath);
    
    // URLマッピングを作成
    console.log('Creating URL mapping...');
    const mapping = createUrlMapping(posts);
    
    // JSONファイルに保存
    writeFileSync(outputPath, JSON.stringify(mapping, null, 2), 'utf-8');
    
    console.log(`\nURL mapping created successfully!`);
    console.log(`Total mappings: ${Object.keys(mapping).length}`);
    console.log(`Unique slugs: ${new Set(Object.values(mapping)).size}`);
    console.log(`Saved to: ${outputPath}`);
  } catch (error) {
    console.error('Failed to create URL mapping:', error);
    process.exit(1);
  }
}

main();
