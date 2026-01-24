import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const postsDir = join(process.cwd(), 'content', 'posts');
const imagesDir = join(process.cwd(), 'public', 'images');
const mappingPath = join(process.cwd(), 'scripts', 'image-url-mapping.json');

function loadImageMapping(): Map<string, string> {
  const mapping = new Map<string, string>();
  
  if (existsSync(mappingPath)) {
    const content = JSON.parse(readFileSync(mappingPath, 'utf-8'));
    for (const [url, filename] of Object.entries(content)) {
      mapping.set(filename as string, url);
    }
  }
  
  return mapping;
}

function extractImagePaths(content: string): string[] {
  const imageRegex = /!\[[^\]]*\]\((\/images\/[^)]+)\)/g;
  const thumbnailRegex = /thumbnail:\s*["']\/images\/([^"']+)["']/g;
  const paths: string[] = [];
  let match;
  
  while ((match = imageRegex.exec(content)) !== null) {
    paths.push(match[1].replace('/images/', ''));
  }
  
  while ((match = thumbnailRegex.exec(content)) !== null) {
    paths.push(match[1]);
  }
  
  return paths;
}

async function downloadImage(url: string, filename: string): Promise<boolean> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return false;
    }
    
    const buffer = await response.arrayBuffer();
    const targetPath = join(imagesDir, filename);
    writeFileSync(targetPath, Buffer.from(buffer));
    console.log(`Downloaded: ${filename}`);
    return true;
  } catch (error) {
    return false;
  }
}

async function main() {
  console.log('Loading image mappings...');
  const imageMap = loadImageMapping();
  
  console.log('\nChecking for missing images in posts...');
  const files = readdirSync(postsDir).filter(f => f.endsWith('.md'));
  const missingImages = new Map<string, string[]>();
  
  for (const file of files) {
    const filePath = join(postsDir, file);
    const content = readFileSync(filePath, 'utf-8');
    const imagePaths = extractImagePaths(content);
    
    for (const imagePath of imagePaths) {
      const fullPath = join(imagesDir, imagePath);
      if (!existsSync(fullPath)) {
        if (!missingImages.has(imagePath)) {
          missingImages.set(imagePath, []);
        }
        missingImages.get(imagePath)!.push(file);
      }
    }
  }
  
  if (missingImages.size === 0) {
    console.log('\nAll images exist!');
    return;
  }
  
  console.log(`\nFound ${missingImages.size} missing images. Attempting to download...`);
  
  let downloaded = 0;
  let failed = 0;
  
  for (const [filename, posts] of missingImages.entries()) {
    console.log(`\nTrying to download: ${filename} (used in ${posts.length} post(s))`);
    
    // Try different URL patterns
    const urlPatterns: string[] = [];
    
    // Check if we have it in the image map
    const mappedUrl = imageMap.get(filename);
    if (mappedUrl) {
      urlPatterns.push(mappedUrl);
    }
    
    // Add common patterns
    urlPatterns.push(
      `http://fabpro.jp/wp-content/uploads/2023/04/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2023/03/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2023/02/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2023/01/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/12/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/11/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/10/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/09/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/08/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/07/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/06/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/05/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/04/${filename}`,
      `http://fabpro.jp/wp-content/uploads/2022/03/${filename}`
    )
    
    let success = false;
    for (const url of urlPatterns) {
      if (await downloadImage(url, filename)) {
        downloaded++;
        success = true;
        break;
      }
    }
    
    if (!success) {
      console.log(`  Failed to download: ${filename}`);
      failed++;
    }
  }
  
  console.log(`\n\nSummary:`);
  console.log(`  Downloaded: ${downloaded}`);
  console.log(`  Failed: ${failed}`);
}

main();
