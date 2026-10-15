import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join } from 'path';

const postsDir = join(process.cwd(), 'content', 'posts');

function fixEscapedUnderscores(content: string): string {
  // 画像URLのエスケープされたアンダースコアを修正
  // ![\](/images/LINE\_ALBUM\_... -> ![](/images/LINE_ALBUM_...
  content = content.replace(/!\\?\[([^\]]*?)\\?\]\(([^)]+)\)/g, (match, alt, url) => {
    const fixedUrl = url.replace(/\\_/g, '_');
    return `![${alt}](${fixedUrl})`;
  });
  
  return content;
}

function main() {
  const files = readdirSync(postsDir).filter(f => f.endsWith('.md'));
  let modifiedCount = 0;
  
  for (const file of files) {
    const filePath = join(postsDir, file);
    const content = readFileSync(filePath, 'utf-8');
    
    // エスケープされたアンダースコアがあるかチェック
    if (content.includes('\\_') && content.includes('/images/')) {
      const fixed = fixEscapedUnderscores(content);
      
      if (fixed !== content) {
        writeFileSync(filePath, fixed, 'utf-8');
        console.log(`Fixed: ${file}`);
        modifiedCount++;
      }
    }
  }
  
  console.log(`\nTotal modified: ${modifiedCount} files`);
}

main();
