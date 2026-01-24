import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join } from 'path';

const postsDir = join(process.cwd(), 'content', 'posts');

function fixFabproLinks(content: string): string {
  // 画像のリンクを修正（fabpro.jp/wp-content/uploads/... -> /images/...）
  content = content.replace(
    /https?:\/\/fabpro\.jp\/wp-content\/uploads\/\d{4}\/\d{2}\/([^)"\s]+)/g,
    '/images/$1'
  );
  
  // thumbnail: の画像パスを修正
  content = content.replace(
    /thumbnail:\s*["']https?:\/\/(?:www\.)?(?:fabpro|fab)\.jp\/(?:wp-content\/uploads\/\d{4}\/\d{2}\/)?([^"']+)["']/g,
    'thumbnail: "/images/$1"'
  );
  
  // 記事内の画像参照を修正
  content = content.replace(
    /!\[[^\]]*\]\(https?:\/\/(?:www\.)?(?:fabpro|fab)\.jp\/(?:wp-content\/uploads\/\d{4}\/\d{2}\/)?([^)]+)\)/g,
    '![](\\/images\\/$1)'
  );
  
  // 内部リンクをルートパスに変更（fabpro.jp/yyyy/mm/dd/slug/ -> /posts/slug）
  content = content.replace(
    /\[([^\]]+)\]\(https?:\/\/(?:www\.)?fabpro\.jp\/\d{4}\/\d{2}\/\d{2}\/([^/)]+)\/?[^)]*\)/g,
    '[$1](/posts/$2)'
  );
  
  // カテゴリーページへのリンク
  content = content.replace(
    /https?:\/\/(?:www\.)?fabpro\.jp\/(race|stadium|training|article)/g,
    '/$1'
  );
  
  return content;
}

function main() {
  const files = readdirSync(postsDir).filter(f => f.endsWith('.md'));
  let modifiedCount = 0;
  
  for (const file of files) {
    const filePath = join(postsDir, file);
    const content = readFileSync(filePath, 'utf-8');
    
    // fabpro.jpまたはfab.jpへの参照があるかチェック
    if (content.includes('fabpro.jp') || content.includes('fab.jp')) {
      const fixed = fixFabproLinks(content);
      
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
