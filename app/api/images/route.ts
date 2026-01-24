import { NextRequest, NextResponse } from 'next/server';
import { BlobServiceClient } from '@azure/storage-blob';
import type { BlobItem } from '@azure/storage-blob';

function getBlobServiceClient() {
  const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const key = process.env.AZURE_STORAGE_ACCOUNT_KEY;
  
  if (!account || !key) {
    throw new Error('Azure Storage credentials not configured');
  }
  
  const connectionString = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  return { client: BlobServiceClient.fromConnectionString(connectionString), account };
}

function getContainerName() {
  return process.env.AZURE_CONTAINER_NAME || 'images';
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const prefix = url.searchParams.get('prefix') || undefined;
  const max = Number(url.searchParams.get('max') || '50');
  const token = url.searchParams.get('token') || undefined;

  try {
    const { client: blobServiceClient, account } = getBlobServiceClient();
    const containerName = getContainerName();
    const containerClient = blobServiceClient.getContainerClient(containerName);
    const byPage = containerClient
      .listBlobsFlat(prefix ? { prefix } : undefined)
      .byPage({ continuationToken: token, maxPageSize: Math.min(Math.max(max, 1), 200) });

    const page = await byPage.next();
    const segment = page.value;

    const items = (segment.segment?.blobItems || []).map((b: BlobItem) => ({
      name: b.name,
      size: b.properties.contentLength || 0,
      contentType: b.properties.contentType || 'application/octet-stream',
      lastModified: b.properties.lastModified ? b.properties.lastModified.toISOString() : null,
      // Provide both direct and proxied URLs; use proxied to avoid public access issues
      blobUrl: `https://${account}.blob.core.windows.net/${containerName}/${b.name}`,
      proxiedUrl: `/api/image/${encodeURIComponent(b.name)}`,
    }));

    return NextResponse.json({
      items,
      nextToken: segment.continuationToken || null,
    });
  } catch (err) {
    console.error('List images error:', err);
    return NextResponse.json({ error: 'Failed to list images' }, { status: 500 });
  }
}
