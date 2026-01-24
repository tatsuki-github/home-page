import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const postsDir = join(process.cwd(), 'content', 'posts');
const imagesDir = join(process.cwd(), 'public', 'images');

function extractImagePaths(content: string): string[] {
  const imageRegex = /!\[[^\]]*\]\((\/images\/[^)]+)\)/g;
  const paths: string[] = [];
  let match;
  
  while ((match = imageRegex.exec(content)) !== null) {
    paths.push(match[1].replace('/images/', ''));
  }
  
  return paths;
}

function main() {
  const files = readdirSync(postsDir).filter(f => f.endsWith('.md'));
  const missingImages = new Set<string>();
  
  for (const file of files) {
    const filePath = join(postsDir, file);
    const content = readFileSync(filePath, 'utf-8');
    const imagePaths = extractImagePaths(content);
    
    for (const imagePath of imagePaths) {
      const fullPath = join(imagesDir, imagePath);
      if (!existsSync(fullPath)) {
        missingImages.add(imagePath);
      }
    }
  }
  
  if (missingImages.size > 0) {
    console.log('Missing images:');
    Array.from(missingImages).sort().forEach(img => {
      console.log(`  ${img}`);
    });
    console.log(`\nTotal missing: ${missingImages.size}`);
  } else {
    console.log('All images exist!');
  }
}

main();
