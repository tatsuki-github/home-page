import { readFileSync, writeFileSync } from 'fs';
import { readdir } from 'fs/promises';
import { join } from 'path';

interface UrlMapping {
  [url: string]: string; // URL -> filename
}

// URLを正規化する関数
function normalizeUrl(url: string): string {
  // CDN URL（i0.wp.comなど）から元のURLを抽出
  if (url.includes('i0.wp.com') || url.includes('i1.wp.com') || url.includes('i2.wp.com')) {
    const match = url.match(/fabpro\.jp\/wp-content\/uploads\/[^?]+/);
    if (match) {
      url = `https://${match[0]}`;
    }
  }
  
  // http://とhttps://を統一（https://に統一）
  let normalized = url.replace(/^http:\/\//, 'https://');
  
  // 末尾のスラッシュを除去
  normalized = normalized.replace(/\/$/, '');
  
  // クエリパラメータを削除
  normalized = normalized.split('?')[0];
  
  return normalized;
}

// サイズ指定付きURLからサイズ指定を削除
function removeSizeSpec(url: string): string {
  // サイズ指定パターン（例：-1024x633.png）を削除
  return url.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
}

// URLからファイル名を取得（マッピングを優先的に使用）
function getFilenameFromUrl(url: string, mapping: UrlMapping, existingFiles: string[]): string | null {
  // 1. マッピングから直接検索
  if (mapping[url]) {
    return mapping[url];
  }
  
  // 2. 正規化されたURLで検索
  const normalized = normalizeUrl(url);
  if (mapping[normalized]) {
    return mapping[normalized];
  }
  
  // 3. http://とhttps://の両方を試す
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
  
  // 4. サイズ指定を削除したURLで検索
  const withoutSize = removeSizeSpec(normalized);
  if (mapping[withoutSize]) {
    return mapping[withoutSize];
  }
  
  // 5. サイズ指定を削除した元のURLで検索
  const originalWithoutSize = removeSizeSpec(url);
  if (mapping[originalWithoutSize]) {
    return mapping[originalWithoutSize];
  }
  
  // 6. マッピングにない場合は、既存のファイルから推測
  return guessOriginalFilename(url, existingFiles);
}

// サイズ指定付きURLから元のファイル名を推測（既存のロジック）
function guessOriginalFilename(url: string, existingFiles: string[]): string | null {
  // CDN URL（i0.wp.comなど）から元のURLを抽出
  let originalUrl = url;
  if (url.includes('i0.wp.com') || url.includes('i1.wp.com') || url.includes('i2.wp.com')) {
    const match = url.match(/fabpro\.jp\/wp-content\/uploads\/[^?]+/);
    if (match) {
      originalUrl = `https://${match[0]}`;
    }
  }
  
  // URLからファイル名を抽出
  const urlParts = originalUrl.split('/');
  let name = urlParts[urlParts.length - 1];
  name = name.split('?')[0]; // クエリパラメータを削除
  
  // サイズ指定パターン（例：-1024x684.jpg）を削除
  const baseName = name.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
  
  // 既存のファイル名と比較（大文字小文字を無視）
  for (const file of existingFiles) {
    const fileBaseName = file.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
    if (fileBaseName.toLowerCase() === baseName.toLowerCase() || file.toLowerCase() === name.toLowerCase()) {
      return file;
    }
  }
  
  // 完全一致しない場合は、ベース名を返す
  return baseName;
}

// Markdownファイル内の画像URLを置換
function replaceImageUrls(content: string, mapping: UrlMapping, existingFiles: string[]): string {
  let result = content;
  
  // thumbnailフィールドの置換
  result = result.replace(
    /^thumbnail:\s*["']?(https?:\/\/fabpro\.jp\/wp-content\/uploads\/[^"'\s]+)["']?/gm,
    (match, url) => {
      const filename = getFilenameFromUrl(url, mapping, existingFiles);
      if (filename) {
        return `thumbnail: "/images/${filename}"`;
      }
      return match;
    }
  );
  
  // HTMLタグ内の画像URLの置換: <img src="url"> または <img src='url'>
  // CDN URL（i0.wp.comなど）にも対応
  result = result.replace(
    /<img\s+[^>]*src=["'](https?:\/\/(?:i[0-9]\.wp\.com\/)?fabpro\.jp\/wp-content\/uploads\/[^"']+)["'][^>]*>/gi,
    (match, url) => {
      const filename = getFilenameFromUrl(url, mapping, existingFiles);
      if (filename) {
        // 元のimgタグの属性を保持しつつ、srcのみを置換
        return match.replace(
          /src=["']https?:\/\/(?:i[0-9]\.wp\.com\/)?fabpro\.jp\/wp-content\/uploads\/[^"']+["']/i,
          `src="/images/${filename}"`
        );
      }
      return match;
    }
  );
  
  // Markdown画像記法の置換: ![](url) または ![alt](url)
  // エスケープされたバックスラッシュにも対応
  // CDN URL（i0.wp.comなど）にも対応
  result = result.replace(
    /!\\?\[([^\]]*)\]\((https?:\/\/(?:i[0-9]\.wp\.com\/)?fabpro\.jp\/wp-content\/uploads\/[^)]+)\)/g,
    (match, alt, url) => {
      const filename = getFilenameFromUrl(url, mapping, existingFiles);
      if (filename) {
        return `![${alt}](/images/${filename})`;
      }
      return match;
    }
  );
  
  return result;
}

async function main() {
  const postsDir = join(process.cwd(), 'content', 'posts');
  const imagesDir = join(process.cwd(), 'public', 'images');
  const mappingPath = join(process.cwd(), 'scripts', 'image-url-mapping.json');
  
  // URLマッピングを読み込む
  let mapping: UrlMapping = {};
  try {
    const mappingContent = readFileSync(mappingPath, 'utf-8');
    mapping = JSON.parse(mappingContent);
    console.log(`Loaded ${Object.keys(mapping).length} URL mappings from image-url-mapping.json`);
  } catch (error) {
    console.warn(`Warning: Could not load image-url-mapping.json: ${error}`);
    console.warn('Continuing without mapping file...');
  }
  
  // 既存の画像ファイル一覧を取得
  let existingFiles: string[] = [];
  try {
    const files = await readdir(imagesDir);
    existingFiles = files.filter((file) => /\.(jpg|jpeg|png|gif|webp)$/i.test(file));
  } catch (error) {
    console.error('Error reading images directory:', error);
    process.exit(1);
  }
  
  console.log(`Found ${existingFiles.length} existing image files`);
  
  try {
    const files = await readdir(postsDir);
    const markdownFiles = files.filter((file) => file.endsWith('.md'));
    
    console.log(`Processing ${markdownFiles.length} markdown files...`);
    
    let updatedCount = 0;
    let totalReplaced = 0;
    
    for (const file of markdownFiles) {
      const filePath = join(postsDir, file);
      const content = readFileSync(filePath, 'utf-8');
      const updatedContent = replaceImageUrls(content, mapping, existingFiles);
      
      if (content !== updatedContent) {
        writeFileSync(filePath, updatedContent, 'utf-8');
        updatedCount++;
        
        // 置換されたURLの数をカウント
        const beforeMatches = content.match(/https?:\/\/fabpro\.jp\/wp-content\/uploads\/[^)\s"']+/g) || [];
        const afterMatches = updatedContent.match(/\/images\/[^)\s"']+/g) || [];
        const replaced = beforeMatches.length - (content.match(/https?:\/\/fabpro\.jp\/wp-content\/uploads\/[^)\s"']+/g) || []).length + afterMatches.length;
        
        console.log(`Updated: ${file}`);
        totalReplaced += replaced;
      }
    }
    
    console.log(`\nReplacement completed!`);
    console.log(`Updated: ${updatedCount} files`);
    console.log(`Total URLs replaced: ${totalReplaced}`);
    console.log(`Unchanged: ${markdownFiles.length - updatedCount} files`);
  } catch (error) {
    console.error('Error processing markdown files:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});
