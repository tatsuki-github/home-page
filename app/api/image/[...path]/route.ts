import { NextRequest, NextResponse } from 'next/server';
import { BlobServiceClient } from '@azure/storage-blob';
import { auth } from '@/app/api/auth/[...nextauth]/route';

function getBlobServiceClient() {
  const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const key = process.env.AZURE_STORAGE_ACCOUNT_KEY;

  if (!account || !key) {
    throw new Error('Azure Storage credentials not configured');
  }

  const connectionString = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  return BlobServiceClient.fromConnectionString(connectionString);
}

function getContainerName() {
  return process.env.AZURE_CONTAINER_NAME || 'images';
}

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await ctx.params;
    const blobName = path.join('/');
    if (!blobName || blobName.includes('..')) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }

    const blobServiceClient = getBlobServiceClient();
    const containerClient = blobServiceClient.getContainerClient(getContainerName());
    const blobClient = containerClient.getBlobClient(blobName);

    const download = await blobClient.download();
    const contentType = download.contentType || 'image/jpeg';

    const chunks: Uint8Array[] = [];
    if (download.readableStreamBody) {
      for await (const chunk of download.readableStreamBody) {
        chunks.push(chunk as Uint8Array);
      }
    }
    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch (err) {
    console.error('Fetch image error:', err);
    return NextResponse.json({ error: 'Failed to fetch image' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admins = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const email = (session.user.email as string).toLowerCase();
    if (!admins.includes(email)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { path } = await ctx.params;
    const oldName = path.join('/');
    if (!oldName || oldName.includes('..')) {
      return NextResponse.json({ error: 'Invalid blob name' }, { status: 400 });
    }

    const body = await req.json();
    const newName = body.newName;
    if (!newName || typeof newName !== 'string' || newName.includes('..')) {
      return NextResponse.json({ error: 'Invalid new name' }, { status: 400 });
    }

    const blobServiceClient = getBlobServiceClient();
    const containerClient = blobServiceClient.getContainerClient(getContainerName());
    const oldBlob = containerClient.getBlobClient(oldName);
    const newBlob = containerClient.getBlobClient(newName);

    const exists = await oldBlob.exists();
    if (!exists) {
      return NextResponse.json({ error: 'Blob not found' }, { status: 404 });
    }

    const targetExists = await newBlob.exists();
    if (targetExists) {
      return NextResponse.json({ error: 'Target name already exists' }, { status: 409 });
    }

    await newBlob.beginCopyFromURL(oldBlob.url);
    await oldBlob.delete();

    return NextResponse.json({ success: true, newName });
  } catch (err) {
    console.error('Rename image error:', err);
    return NextResponse.json({ error: 'Failed to rename image' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admins = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const email = (session.user.email as string).toLowerCase();
    if (!admins.includes(email)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { path } = await ctx.params;
    const blobName = path.join('/');
    if (!blobName || blobName.includes('..')) {
      return NextResponse.json({ error: 'Invalid blob name' }, { status: 400 });
    }

    const blobServiceClient = getBlobServiceClient();
    const containerClient = blobServiceClient.getContainerClient(getContainerName());
    await containerClient.deleteBlob(blobName);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete image error:', err);
    return NextResponse.json({ error: 'Failed to delete image' }, { status: 500 });
  }
}
