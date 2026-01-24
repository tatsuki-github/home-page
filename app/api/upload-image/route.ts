import 'dotenv/config';
import { BlobServiceClient } from '@azure/storage-blob';
import { NextRequest, NextResponse } from 'next/server';

function getBlobServiceClient() {
  const storageAccountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const storageAccountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
  
  if (!storageAccountName || !storageAccountKey) {
    throw new Error('Azure Storage credentials not configured');
  }
  
  const connectionString = `DefaultEndpointsProtocol=https;AccountName=${storageAccountName};AccountKey=${storageAccountKey};EndpointSuffix=core.windows.net`;
  return BlobServiceClient.fromConnectionString(connectionString);
}

function getContainerName() {
  return process.env.AZURE_CONTAINER_NAME || 'images';
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'ファイルがアップロードされていません' },
        { status: 400 }
      );
    }

    // ファイルサイズチェック（10MB以下）
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'ファイルサイズが大きすぎます（最大10MB）' },
        { status: 400 }
      );
    }

    // ファイル形式チェック
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: '画像ファイルのみアップロード可能です' },
        { status: 400 }
      );
    }

    const blobServiceClient = getBlobServiceClient();
    const containerClient = blobServiceClient.getContainerClient(getContainerName());
    
    // ファイル名にタイムスタンプを追加（重複防止）
    const timestamp = Date.now();
    const fileName = `paste-${timestamp}-${file.name}`;
    const blobClient = containerClient.getBlockBlobClient(fileName);

    const buffer = await file.arrayBuffer();
    await blobClient.upload(buffer, buffer.byteLength, {
      blobHTTPHeaders: {
        blobContentType: file.type,
      },
    });

    const storageAccountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
    const containerName = getContainerName();
    const blobUrl = `https://${storageAccountName}.blob.core.windows.net/${containerName}/${fileName}`;
    const markdownUrl = `![](${blobUrl})`;

    return NextResponse.json({
      success: true,
      url: blobUrl,
      markdownUrl: markdownUrl,
      fileName: fileName,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'アップロードに失敗しました' },
      { status: 500 }
    );
  }
}
