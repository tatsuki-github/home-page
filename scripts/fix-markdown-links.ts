import { readFileSync, writeFileSync } from 'fs';
import { readdir } from 'fs/promises';
import { join } from 'path';

// 日本語ファイル名を実際のファイル名にマッピング
// マッピングファイルから取得した情報と、実際のファイル名のパターンに基づく
const filenameMapping: Record<string, string> = {
  // マッピングファイルから取得
  '名称未設定のデザイン-1-1.png': '____________-1-1.png',
  '名称未設定のデザイン-16.png': '____________-16.png',
  '名称未設定のデザイン-5-1.png': '____________-5-1.png',
  // 濁点なしのバージョン
  '名称未設定のデザイン-5.png': '____________-5-1.png', // -5.png は -5-1.png にマッピング
  '名称未設定のデザイン-16.png': '____________-16.png',
  // その他のファイル名は、実際のファイルが存在するか確認してマッピング
};

// 実際のファイル名のリストを取得
async function getActualFilenames(): Promise<string[]> {
  const imagesDir = join(process.cwd(), 'public', 'images');
  try {
    const files = await readdir(imagesDir);
    return files.filter((file) => /\.(png|jpg|jpeg|gif|webp)$/i.test(file));
  } catch (error) {
    console.error('Error reading images directory:', error);
    return [];
  }
}

// 日本語ファイル名から実際のファイル名を推測
function guessActualFilename(japaneseName: string, actualFiles: string[]): string | null {
  // 既存のマッピングを確認
  if (filenameMapping[japaneseName]) {
    return filenameMapping[japaneseName];
  }
  
  // パターンマッチング: 数字部分を抽出
  const match = japaneseName.match(/-(\d+)(?:-(\d+))?\.png$/);
  if (!match) {
    return null;
  }
  
  const num1 = match[1];
  const num2 = match[2];
  
  // パターン1: -5.png → -5-1.png を探す
  if (!num2) {
    const pattern1 = `____________-${num1}-1.png`;
    if (actualFiles.includes(pattern1)) {
      return pattern1;
    }
    // パターン2: -5.png → -5.png を探す（存在しない可能性が高い）
    const pattern2 = `____________-${num1}.png`;
    if (actualFiles.includes(pattern2)) {
      return pattern2;
    }
  } else {
    // パターン3: -5-1.png → -5-1.png を探す
    const pattern = `____________-${num1}-${num2}.png`;
    if (actualFiles.includes(pattern)) {
      return pattern;
    }
  }
  
  return null;
}

// マークダウンファイル内のエスケープされたバックスラッシュを削除し、ファイル名を修正
function fixMarkdownContent(content: string, actualFiles: string[]): string {
  let result = content;
  
  // 1. 日本語ファイル名を実際のファイル名に変換（先に処理）
  result = result.replace(/\/images\/(名称未設定[^)]+\.png)/g, (match, japaneseName) => {
    const actualName = guessActualFilename(japaneseName, actualFiles);
    if (actualName) {
      return `/images/${actualName}`;
    }
    return match; // 見つからない場合はそのまま
  });
  
  // 2. エスケープされた画像記法を修正: ![\](/images/...) → ![](/images/...)
  result = result.replace(/!\\?\[\\?\]\(([^)]+)\)/g, (match, url) => {
    return `![](${url})`;
  });
  
  // 3. 画像とリンクの組み合わせを修正: \[!\[\](/images/...)\](URL) → [![](/images/...)](URL)
  result = result.replace(/\\?\[!\\?\[\\?\]\(([^)]+)\)\\?\]\(([^)]+)\)/g, (match, imageUrl, linkUrl) => {
    return `[![](${imageUrl})](${linkUrl})`;
  });
  
  // 4. エスケープされたリンク記法を修正: \[テキスト\](URL) → [テキスト](URL)
  result = result.replace(/\\?\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
    // 既に画像記法が含まれている場合はスキップ（上で処理済み）
    if (text.includes('![](')) {
      return match;
    }
    return `[${text}](${url})`;
  });
  
  // 5. 残っているエスケープされたバックスラッシュを削除
  result = result.replace(/\\\[/g, '[');
  result = result.replace(/\\\]/g, ']');
  result = result.replace(/\\!/g, '!');
  
  return result;
}

async function main() {
  const postsDir = join(process.cwd(), 'content', 'posts');
  const actualFiles = await getActualFilenames();
  
  console.log(`Found ${actualFiles.length} actual image files`);
  
  try {
    const files = await readdir(postsDir);
    const markdownFiles = files.filter((file) => file.endsWith('.md'));
    
    console.log(`Processing ${markdownFiles.length} markdown files...`);
    
    let updatedCount = 0;
    const missingFiles: string[] = [];
    
    for (const file of markdownFiles) {
      const filePath = join(postsDir, file);
      const content = readFileSync(filePath, 'utf-8');
      const updatedContent = fixMarkdownContent(content, actualFiles);
      
      if (content !== updatedContent) {
        writeFileSync(filePath, updatedContent, 'utf-8');
        updatedCount++;
        console.log(`Updated: ${file}`);
        
        // 日本語ファイル名が使用されているが、実際のファイルが見つからない場合を記録
        const japaneseMatches = updatedContent.matchAll(/\/images\/(名称未設定[^)]+\.png)/g);
        for (const match of japaneseMatches) {
          const japaneseName = match[1];
          if (!guessActualFilename(japaneseName, actualFiles)) {
            missingFiles.push(`${file}: ${japaneseName}`);
          }
        }
      }
    }
    
    console.log(`\nFix completed!`);
    console.log(`Updated: ${updatedCount} files`);
    console.log(`Unchanged: ${markdownFiles.length - updatedCount} files`);
    
    if (missingFiles.length > 0) {
      console.log(`\nWarning: ${missingFiles.length} files referenced but not found:`);
      missingFiles.forEach((file) => console.log(`  - ${file}`));
    }
  } catch (error) {
    console.error('Error processing markdown files:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});
