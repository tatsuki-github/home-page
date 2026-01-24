import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { glob } from 'glob';

const STORAGE_ACCOUNT_NAME = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const CONTAINER_NAME = process.env.AZURE_CONTAINER_NAME || 'images';

if (!STORAGE_ACCOUNT_NAME) {
  console.error('❌ エラー: AZURE_STORAGE_ACCOUNT_NAME が設定されていません');
  process.exit(1);
}

const BLOB_URL_PREFIX = `https://${STORAGE_ACCOUNT_NAME}.blob.core.windows.net/${CONTAINER_NAME}/`;

function updateImagePathsInMarkdown() {
  const postsDir = path.join(process.cwd(), 'content', 'posts');

  // *.md ファイルを取得
  const files = glob.sync('**/*.md', { cwd: postsDir });

  let updatedCount = 0;

  for (const file of files) {
    const filePath = path.join(postsDir, file);
    let content = fs.readFileSync(filePath, 'utf-8');
    const originalContent = content;

    // thumbnail フィールドの更新
    content = content.replace(
      /thumbnail:\s*"\/images\/([^"]+)"/g,
      `thumbnail: "${BLOB_URL_PREFIX}$1"`
    );

    // Markdown 画像の更新 ![alt](/images/xxx.png)
    content = content.replace(
      /!\[([^\]]*)\]\(\/images\/([^)]+)\)/g,
      `![$1](${BLOB_URL_PREFIX}$2)`
    );

    // 通常のリンク内の画像パスも更新
    content = content.replace(
      /\(\/images\/([^)]+)\)/g,
      `(${BLOB_URL_PREFIX}$1)`
    );

    if (content !== originalContent) {
      fs.writeFileSync(filePath, content, 'utf-8');
      updatedCount++;
      console.log(`✅ 更新: ${file}`);
    }
  }

  console.log(`\n✨ 更新完了: ${updatedCount} ファイル`);
  console.log(`\n📝 すべての画像パスが以下に変更されました:`);
  console.log(`${BLOB_URL_PREFIX}`);
}

updateImagePathsInMarkdown();
