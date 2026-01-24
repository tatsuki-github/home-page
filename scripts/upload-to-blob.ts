import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { BlobServiceClient } from '@azure/storage-blob';

const STORAGE_ACCOUNT_NAME = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const STORAGE_ACCOUNT_KEY = process.env.AZURE_STORAGE_ACCOUNT_KEY;
const CONTAINER_NAME = process.env.AZURE_CONTAINER_NAME || 'images';

if (!STORAGE_ACCOUNT_NAME || !STORAGE_ACCOUNT_KEY) {
  console.error('❌ エラー: 環境変数が設定されていません');
  console.error('以下の環境変数を設定してください:');
  console.error('  - AZURE_STORAGE_ACCOUNT_NAME');
  console.error('  - AZURE_STORAGE_ACCOUNT_KEY');
  process.exit(1);
}

async function uploadImagesToBlob() {
  const imagesDir = path.join(process.cwd(), 'public', 'images');

  if (!fs.existsSync(imagesDir)) {
    console.error(`❌ 画像ディレクトリが見つかりません: ${imagesDir}`);
    process.exit(1);
  }

  try {
    // Azure Blob Storage に接続
    const connectionString = `DefaultEndpointsProtocol=https;AccountName=${STORAGE_ACCOUNT_NAME};AccountKey=${STORAGE_ACCOUNT_KEY};EndpointSuffix=core.windows.net`;
    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerClient = blobServiceClient.getContainerClient(CONTAINER_NAME);

    // コンテナが存在しなければ作成
    try {
      await containerClient.create();
      console.log(`✅ コンテナ '${CONTAINER_NAME}' を作成しました`);
    } catch (error: any) {
      if (error.code !== 'ContainerAlreadyExists') {
        throw error;
      }
    }

    // 画像ファイルをアップロード
    const files = fs.readdirSync(imagesDir);
    let uploadedCount = 0;

    for (const file of files) {
      const filePath = path.join(imagesDir, file);
      const stat = fs.statSync(filePath);

      if (stat.isFile()) {
        const fileStream = fs.createReadStream(filePath);
        const blockBlobClient = containerClient.getBlockBlobClient(file);

        await blockBlobClient.uploadStream(fileStream);
        uploadedCount++;
        console.log(`✅ アップロード: ${file}`);
      }
    }

    console.log(`\n✨ アップロード完了: ${uploadedCount} ファイル`);
    console.log(`\n🔗 Blob URL プレフィックス:`);
    console.log(`https://${STORAGE_ACCOUNT_NAME}.blob.core.windows.net/${CONTAINER_NAME}/`);
  } catch (error) {
    console.error('❌ アップロードエラー:', error);
    process.exit(1);
  }
}

uploadImagesToBlob();
