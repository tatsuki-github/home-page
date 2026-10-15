import { readFileSync, writeFileSync } from 'fs';
import { readdir } from 'fs/promises';
import { join } from 'path';

interface UrlMapping {
  [url: string]: string; // URL -> slug
}

// URLを正規化する関数（create-url-mapping.tsと同じロジック）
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

// URLからslugを取得する関数
function getSlugFromUrl(url: string, mapping: UrlMapping): string | null {
  // 直接マッピングを確認
  if (mapping[url]) {
    return mapping[url];
  }
  
  // 正規化されたURLで確認
  const normalized = normalizeUrl(url);
  if (mapping[normalized]) {
    return mapping[normalized];
  }
  
  // http://とhttps://の両方を確認
  if (url.startsWith('https://')) {
    const httpVersion = url.replace(/^https:\/\//, 'http://');
    if (mapping[httpVersion]) {
      return mapping[httpVersion];
    }
    if (mapping[normalizeUrl(httpVersion)]) {
      return mapping[normalizeUrl(httpVersion)];
    }
  } else if (url.startsWith('http://')) {
    const httpsVersion = url.replace(/^http:\/\//, 'https://');
    if (mapping[httpsVersion]) {
      return mapping[httpsVersion];
    }
    if (mapping[normalizeUrl(httpsVersion)]) {
      return mapping[normalizeUrl(httpsVersion)];
    }
  }
  
  // 末尾スラッシュあり/なしの両方を確認
  if (!url.endsWith('/')) {
    const withSlash = url + '/';
    if (mapping[withSlash]) {
      return mapping[withSlash];
    }
    if (mapping[normalizeUrl(withSlash)]) {
      return mapping[normalizeUrl(withSlash)];
    }
  } else {
    const withoutSlash = url.slice(0, -1);
    if (mapping[withoutSlash]) {
      return mapping[withoutSlash];
    }
    if (mapping[normalizeUrl(withoutSlash)]) {
      return mapping[normalizeUrl(withoutSlash)];
    }
  }
  
  return null;
}

// Markdownファイル内のfabpro.jpリンクを変換
function replaceFabproLinks(content: string, mapping: UrlMapping): { content: string; replacedCount: number; notFoundUrls: Set<string> } {
  let replacedCount = 0;
  const notFoundUrls = new Set<string>();
  
  // Markdown形式のリンク: [text](url) または ![alt](url)
  // fabpro.jpへのリンクのみを対象とする
  // エスケープされたアンダースコア（\_）にも対応
  const markdownLinkRegex = /(\[([^\]]*)\]\((https?:\/\/fabpro\.jp\/[^)]+)\))/g;
  content = content.replace(markdownLinkRegex, (match, fullMatch, linkText, url) => {
    // エスケープされたアンダースコアを通常のアンダースコアに変換
    const normalizedUrl = url.replace(/\\_/g, '_');
    const slug = getSlugFromUrl(normalizedUrl, mapping);
    if (slug) {
      replacedCount++;
      return `[${linkText}](/posts/${encodeURIComponent(slug)})`;
    } else {
      notFoundUrls.add(url);
      return match; // マッピングが見つからない場合はそのまま
    }
  });
  
  // HTML形式のリンク: <a href="url">text</a>
  const htmlLinkRegex = /<a\s+[^>]*href=["'](https?:\/\/fabpro\.jp\/[^"']+)["'][^>]*>([^<]*)<\/a>/gi;
  content = content.replace(htmlLinkRegex, (match, url, linkText) => {
    const slug = getSlugFromUrl(url, mapping);
    if (slug) {
      replacedCount++;
      return `<a href="/posts/${encodeURIComponent(slug)}">${linkText}</a>`;
    } else {
      notFoundUrls.add(url);
      return match; // マッピングが見つからない場合はそのまま
    }
  });
  
  // HTML形式のリンク（属性の順序が異なる場合）: <a>text</a> の中にhrefがある場合
  const htmlLinkRegex2 = /<a\s+[^>]*>([^<]*)<\/a>/gi;
  content = content.replace(htmlLinkRegex2, (match, linkText) => {
    // href属性を抽出
    const hrefMatch = match.match(/href=["'](https?:\/\/fabpro\.jp\/[^"']+)["']/i);
    if (hrefMatch) {
      const url = hrefMatch[1];
      const slug = getSlugFromUrl(url, mapping);
      if (slug) {
        replacedCount++;
        return match.replace(/href=["'][^"']+["']/i, `href="/posts/${encodeURIComponent(slug)}"`);
      } else {
        notFoundUrls.add(url);
      }
    }
    return match;
  });
  
  return { content, replacedCount, notFoundUrls };
}

async function main() {
  const mappingPath = join(process.cwd(), 'scripts', 'url-mapping.json');
  const postsDirectory = join(process.cwd(), 'content', 'posts');
  
  try {
    // URLマッピングを読み込む
    console.log(`Loading URL mapping from: ${mappingPath}`);
    const mappingContent = readFileSync(mappingPath, 'utf-8');
    const mapping: UrlMapping = JSON.parse(mappingContent);
    console.log(`Loaded ${Object.keys(mapping).length} URL mappings`);
    
    // Markdownファイルを取得
    const files = await readdir(postsDirectory);
    const markdownFiles = files.filter((file) => file.endsWith('.md'));
    
    console.log(`Processing ${markdownFiles.length} markdown files...`);
    
    let totalReplaced = 0;
    let updatedFilesCount = 0;
    const allNotFoundUrls = new Set<string>();
    
    for (const file of markdownFiles) {
      const filePath = join(postsDirectory, file);
      const content = readFileSync(filePath, 'utf-8');
      
      const { content: updatedContent, replacedCount, notFoundUrls } = replaceFabproLinks(content, mapping);
      
      if (replacedCount > 0) {
        writeFileSync(filePath, updatedContent, 'utf-8');
        updatedFilesCount++;
        totalReplaced += replacedCount;
        console.log(`Updated: ${file} (${replacedCount} links replaced)`);
      }
      
      notFoundUrls.forEach((url) => allNotFoundUrls.add(url));
    }
    
    console.log(`\nReplacement completed!`);
    console.log(`Updated: ${updatedFilesCount} files`);
    console.log(`Total links replaced: ${totalReplaced}`);
    console.log(`Unchanged: ${markdownFiles.length - updatedFilesCount} files`);
    
    if (allNotFoundUrls.size > 0) {
      console.warn(`\nWarning: ${allNotFoundUrls.size} URLs not found in mapping:`);
      Array.from(allNotFoundUrls).slice(0, 10).forEach((url) => {
        console.warn(`  - ${url}`);
      });
      if (allNotFoundUrls.size > 10) {
        console.warn(`  ... and ${allNotFoundUrls.size - 10} more`);
      }
    }
  } catch (error) {
    console.error('Failed to replace links:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});
