import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, basename } from 'path';
import { readdir } from 'fs/promises';

interface ImageUrl {
  url: string;
  filename: string;
}

// ファイル名をサニタイズ（特殊文字をエスケープ）
function sanitizeFilename(filename: string): string {
  // URLからファイル名を抽出
  const urlParts = filename.split('/');
  let name = urlParts[urlParts.length - 1];
  
  // クエリパラメータを削除（?ssl=1など）
  name = name.split('?')[0];
  
  // 特殊文字をアンダースコアに置換
  name = name.replace(/[^a-zA-Z0-9._-]/g, '_');
  
  return name;
}

// Markdownファイルから画像URLを抽出
function extractImageUrlsFromMarkdown(content: string): string[] {
  const urls: string[] = [];
  
  // thumbnailフィールドから抽出
  // thumbnail フィールド（任意の外部URL）を抽出
  const thumbnailMatch = content.match(/^thumbnail:\s*["']?(https?:\/\/[^"'\s]+)["']?/m);
  if (thumbnailMatch) {
    urls.push(thumbnailMatch[1]);
  }

  // Markdown画像記法から抽出: ![](url) または ![alt](url) - 任意のホストを許可
  const markdownImageRegex = /!\[.*?\]\((https?:\/\/[^)]+)\)/g;
  let match;
  while ((match = markdownImageRegex.exec(content)) !== null) {
    urls.push(match[1]);
  }

  // HTMLの<img>タグからsrcを抽出
  const htmlImgRegex = /<img[^>]+src=["'](https?:\/\/[^"']+)["']/g;
  while ((match = htmlImgRegex.exec(content)) !== null) {
    urls.push(match[1]);
  }

  // 行単位で裸のURLが書かれているケースも拾う（例: http://fabpro.jp/...）
  const urlLineRegex = /^(https?:\/\/[^\s)]+)/gm;
  while ((match = urlLineRegex.exec(content)) !== null) {
    const u = match[1];
    // 画像らしいURLか、wp-uploadsやblobストレージを含むURLのみ追加
    if (/\.(jpe?g|png|gif|webp|svg)(\?.*)?$/i.test(u) || u.includes('/wp-content/uploads/') || u.includes('blob.core.windows.net')) {
      urls.push(u);
    }
  }
  
  return urls;
}

// HTMLコンテンツから画像URLを抽出
function extractImageUrlsFromHtml(content: string): string[] {
  const urls: string[] = [];
  
  // <img>タグのsrc属性から抽出
  const imgRegex = /<img[^>]+src=["'](https?:\/\/fabpro\.jp\/wp-content\/uploads\/[^"']+)["']/g;
  let match;
  while ((match = imgRegex.exec(content)) !== null) {
    urls.push(match[1]);
  }
  
  return urls;
}

// 画像をダウンロード
async function downloadImage(url: string, outputPath: string): Promise<boolean> {
  try {
    // httpsに統一
    const httpsUrl = url.replace(/^http:/, 'https:');
    
    const response = await fetch(httpsUrl);
    if (!response.ok) {
      console.error(`Failed to download ${url}: ${response.status} ${response.statusText}`);
      return false;
    }
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    writeFileSync(outputPath, buffer);
    return true;
  } catch (error) {
    console.error(`Error downloading ${url}:`, error);
    return false;
  }
}

async function main() {
  const postsDir = join(process.cwd(), 'content', 'posts');
  const aboutFabproPath = join(process.cwd(), 'app', 'about_fabpro', 'page.tsx');
  const imagesDir = join(process.cwd(), 'public', 'images');
  
  // 出力ディレクトリを作成
  if (!existsSync(imagesDir)) {
    mkdirSync(imagesDir, { recursive: true });
  }
  
  const imageUrls = new Set<string>();
  
  // Markdownファイルから画像URLを抽出
  try {
    const files = await readdir(postsDir);
    const markdownFiles = files.filter((file) => file.endsWith('.md'));
    
    console.log(`Scanning ${markdownFiles.length} markdown files...`);
    
    for (const file of markdownFiles) {
      const filePath = join(postsDir, file);
      const content = readFileSync(filePath, 'utf-8');
      const urls = extractImageUrlsFromMarkdown(content);
      
      urls.forEach((url) => imageUrls.add(url));
    }
  } catch (error) {
    console.error('Error reading markdown files:', error);
  }
  
  // about_fabpro/page.tsxから画像URLを抽出
  try {
    const content = readFileSync(aboutFabproPath, 'utf-8');
    const urls = extractImageUrlsFromHtml(content);
    
    urls.forEach((url) => imageUrls.add(url));
  } catch (error) {
    console.error('Error reading about_fabpro/page.tsx:', error);
  }
  
  console.log(`Found ${imageUrls.size} unique image URLs`);
  
  // 画像をダウンロード
  let successCount = 0;
  let errorCount = 0;
  const urlToFilename = new Map<string, string>();
  
  for (const url of imageUrls) {
    const filename = sanitizeFilename(url);
    const outputPath = join(imagesDir, filename);
    
    // 既に存在する場合はスキップ
    if (existsSync(outputPath)) {
      console.log(`Skipping ${filename} (already exists)`);
      urlToFilename.set(url, filename);
      continue;
    }
    
    console.log(`Downloading ${url} -> ${filename}...`);
    const success = await downloadImage(url, outputPath);
    
    if (success) {
      successCount++;
      urlToFilename.set(url, filename);
    } else {
      errorCount++;
    }
    
    // レート制限を避けるために少し待機
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  
  // URLマッピングをJSONファイルに保存（後で置換スクリプトで使用）
  const mappingPath = join(process.cwd(), 'scripts', 'image-url-mapping.json');
  const mapping = Object.fromEntries(urlToFilename);
  writeFileSync(mappingPath, JSON.stringify(mapping, null, 2), 'utf-8');
  
  console.log(`\nDownload completed!`);
  console.log(`Success: ${successCount} images`);
  console.log(`Errors: ${errorCount} images`);
  console.log(`Skipped: ${imageUrls.size - successCount - errorCount} images (already exists)`);
  console.log(`\nURL mapping saved to: ${mappingPath}`);
}

main().catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});
