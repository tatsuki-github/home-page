import { readFileSync, writeFileSync } from 'fs';
import { readdir } from 'fs/promises';
import { join } from 'path';

// URLマッピングを読み込む
function loadImageUrlMapping(): Record<string, string> {
  try {
    const mappingPath = join(process.cwd(), 'scripts', 'image-url-mapping.json');
    const content = readFileSync(mappingPath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Error loading image URL mapping:', error);
    return {};
  }
}

// Markdownファイル内の画像URLを置換
function replaceImageUrls(content: string, urlMapping: Record<string, string>): string {
  let result = content;
  
  // thumbnailフィールドの置換
  result = result.replace(
    /^thumbnail:\s*["']?(https?:\/\/fabpro\.jp\/wp-content\/uploads\/[^"'\s]+)["']?/gm,
    (match, url) => {
      const filename = urlMapping[url] || extractOriginalFilename(url, urlMapping);
      if (filename) {
        return `thumbnail: "/images/${filename}"`;
      }
      return match;
    }
  );
  
  // Markdown画像記法の置換: ![](url) または ![alt](url)
  result = result.replace(
    /!\[([^\]]*)\]\((https?:\/\/fabpro\.jp\/wp-content\/uploads\/[^)]+)\)/g,
    (match, alt, url) => {
      const filename = urlMapping[url] || extractOriginalFilename(url, urlMapping);
      if (filename) {
        return `![${alt}](/images/${filename})`;
      }
      return match;
    }
  );
  
  return result;
}

// サイズ指定付きURLから元のファイル名を抽出
function extractOriginalFilename(url: string, urlMapping: Record<string, string>): string | null {
  // URLを正規化（http/httpsの違いを無視）
  const normalizedUrl = url.replace(/^https?:/, '');
  
  // サイズ指定パターン（例：-1024x684.jpg）を削除してベースURLを作成
  const baseUrl = normalizedUrl.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
  
  // マッピング内で一致するものを探す
  for (const [mappedUrl, filename] of Object.entries(urlMapping)) {
    const normalizedMappedUrl = mappedUrl.replace(/^https?:/, '');
    const mappedBaseUrl = normalizedMappedUrl.replace(/-\d+x\d+(\.[a-zA-Z0-9]+)$/, '$1');
    
    // ベースURLが一致するか、完全一致するか確認
    if (baseUrl === mappedBaseUrl || normalizedUrl === normalizedMappedUrl) {
      return filename;
    }
  }
  
  // マッピングにない場合は、URLから直接ファイル名を抽出
  const urlParts = baseUrl.split('/');
  let name = urlParts[urlParts.length - 1];
  name = name.split('?')[0]; // クエリパラメータを削除
  
  // 特殊文字をサニタイズ
  name = name.replace(/[^a-zA-Z0-9._-]/g, '_');
  
  return name || null;
}

async function main() {
  const postsDir = join(process.cwd(), 'content', 'posts');
  const urlMapping = loadImageUrlMapping();
  
  if (Object.keys(urlMapping).length === 0) {
    console.error('No URL mapping found. Please run download-images.ts first.');
    process.exit(1);
  }
  
  console.log(`Loaded ${Object.keys(urlMapping).length} URL mappings`);
  
  try {
    const files = await readdir(postsDir);
    const markdownFiles = files.filter((file) => file.endsWith('.md'));
    
    console.log(`Processing ${markdownFiles.length} markdown files...`);
    
    let updatedCount = 0;
    
    for (const file of markdownFiles) {
      const filePath = join(postsDir, file);
      const content = readFileSync(filePath, 'utf-8');
      const updatedContent = replaceImageUrls(content, urlMapping);
      
      if (content !== updatedContent) {
        writeFileSync(filePath, updatedContent, 'utf-8');
        updatedCount++;
        console.log(`Updated: ${file}`);
      }
    }
    
    console.log(`\nReplacement completed!`);
    console.log(`Updated: ${updatedCount} files`);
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
