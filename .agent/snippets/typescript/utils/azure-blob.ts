/**
 * azure-blob — Azure Storage Blob CRUD ユーティリティ
 *
 * 設計原則（Effective TypeScript）:
 * - BlobError をタグ付きユニオンで表現し、不正な状態を型レベルで排除（項目29, 34）
 * - Result<T, BlobError> でエラーを値として扱い、例外に依存しない（項目29）
 * - any を排除し unknown + 型ガードで Azure SDK エラーを安全に処理（項目46）
 * - パブリック API には戻り値型を明示（項目19）
 * - enum を避けユニオン型でエラー種別を表現（項目72）
 *
 * @requires @azure/storage-blob
 */

import type { ContainerClient } from "@azure/storage-blob";
import {
  BlobServiceClient,
  StorageSharedKeyCredential,
} from "@azure/storage-blob";
import { type Result, tryCatchAsync } from "./result";

// ================================================================
// 型定義
// ================================================================

/**
 * Blob 操作エラーのタグ付きユニオン（Effective TypeScript 項目29, 34）
 *
 * 不正な状態を型レベルで排除し、エラーの種別ごとに異なるプロパティを持つ。
 * `kind` フィールドで switch 文による網羅性チェックが可能。
 *
 * @example
 * if (error.kind === "not-found") {
 *   console.log(error.blobName); // 型安全にアクセス可能
 * }
 */
export type BlobError =
  | { readonly kind: "not-found"; readonly message: string; readonly blobName: string }
  | { readonly kind: "unauthorized"; readonly message: string }
  | {
      readonly kind: "container-not-found";
      readonly message: string;
      readonly containerName: string;
    }
  | { readonly kind: "conflict"; readonly message: string; readonly blobName: string }
  | { readonly kind: "network"; readonly message: string }
  | { readonly kind: "unknown"; readonly message: string; readonly cause: unknown };

/** Blob のプロパティ */
export interface BlobMetadata {
  readonly name: string;
  readonly contentLength: number;
  readonly contentType: string;
  readonly lastModified: Date;
  readonly etag: string;
  readonly metadata: Readonly<Record<string, string>>;
}

/** コンテナ内 Blob の一覧アイテム */
export interface BlobListItem {
  readonly name: string;
  readonly contentLength: number;
  readonly contentType: string;
  readonly lastModified: Date;
}

/** Blob ダウンロード結果 */
export interface BlobDownloadResult {
  readonly content: Buffer;
  readonly contentType: string;
  readonly contentLength: number;
  readonly metadata: Readonly<Record<string, string>>;
}

/** Blob アップロードオプション */
export interface BlobUploadOptions {
  /** MIME タイプ（例: "application/json", "image/png"） */
  readonly contentType?: string;
  /** Blob に付与するカスタムメタデータ */
  readonly metadata?: Readonly<Record<string, string>>;
  /** 既存 Blob を上書きするか（デフォルト: true） */
  readonly overwrite?: boolean;
}

/** Blob 一覧取得オプション */
export interface BlobListOptions {
  /** プレフィックスで絞り込む（例: "images/2024/"） */
  readonly prefix?: string;
  /** 最大取得件数 */
  readonly maxResults?: number;
}

// ================================================================
// BlobError ファクトリ（result.ts / async-state.ts と同じ型・値同名パターン）
// ================================================================

// eslint-disable-next-line @typescript-eslint/no-namespace
export const BlobError = {
  notFound: (blobName: string, message: string): BlobError => ({
    kind: "not-found",
    message,
    blobName,
  }),
  unauthorized: (message: string): BlobError => ({
    kind: "unauthorized",
    message,
  }),
  containerNotFound: (containerName: string, message: string): BlobError => ({
    kind: "container-not-found",
    message,
    containerName,
  }),
  conflict: (blobName: string, message: string): BlobError => ({
    kind: "conflict",
    message,
    blobName,
  }),
  network: (message: string): BlobError => ({
    kind: "network",
    message,
  }),
  unknown: (cause: unknown): BlobError => ({
    kind: "unknown",
    message: cause instanceof Error ? cause.message : String(cause),
    cause,
  }),
} as const;

// ================================================================
// 型ガード
// ================================================================

export function isNotFoundError(
  error: BlobError,
): error is Extract<BlobError, { kind: "not-found" }> {
  return error.kind === "not-found";
}

export function isUnauthorizedError(
  error: BlobError,
): error is Extract<BlobError, { kind: "unauthorized" }> {
  return error.kind === "unauthorized";
}

export function isConflictError(
  error: BlobError,
): error is Extract<BlobError, { kind: "conflict" }> {
  return error.kind === "conflict";
}

// ================================================================
// 内部ユーティリティ
// ================================================================

/**
 * Azure SDK の RestError を BlobError タグ付きユニオンに変換する。
 *
 * unknown を受け取り型ガードで安全に statusCode を確認（項目46）。
 */
function fromAzureError(blobName: string, cause: unknown): BlobError {
  if (cause instanceof Error && "statusCode" in cause) {
    const err = cause as Error & { statusCode: unknown };
    switch (err.statusCode) {
      case 404:
        return BlobError.notFound(blobName, err.message);
      case 401:
      case 403:
        return BlobError.unauthorized(err.message);
      case 409:
        return BlobError.conflict(blobName, err.message);
    }
  }
  return BlobError.unknown(cause);
}

/**
 * Node.js の Readable ストリームを Buffer に変換する。
 */
async function streamToBuffer(stream: NodeJS.ReadableStream): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string));
  }
  return Buffer.concat(chunks);
}

// ================================================================
// クライアントファクトリ
// ================================================================

/**
 * 接続文字列から ContainerClient を作成する。
 *
 * @example
 * const container = createContainerClient(process.env.AZURE_STORAGE_CONNECTION_STRING!, "my-container");
 */
export function createContainerClient(
  connectionString: string,
  containerName: string,
): ContainerClient {
  return BlobServiceClient.fromConnectionString(connectionString).getContainerClient(
    containerName,
  );
}

/**
 * アカウント名とアカウントキーから ContainerClient を作成する。
 */
export function createContainerClientWithKey(
  accountName: string,
  accountKey: string,
  containerName: string,
): ContainerClient {
  const credential = new StorageSharedKeyCredential(accountName, accountKey);
  const url = `https://${accountName}.blob.core.windows.net`;
  return new BlobServiceClient(url, credential).getContainerClient(containerName);
}

// ================================================================
// CRUD 操作
// ================================================================

/**
 * Blob をアップロードする（Create / Update）
 *
 * @param container - 対象の ContainerClient
 * @param blobName - Blob 名（"dir/file.txt" 形式でパスを含めることも可）
 * @param data - アップロードするデータ
 * @param options - アップロードオプション
 * @returns BlobMetadata（成功）または BlobError（失敗）
 */
export async function uploadBlob(
  container: ContainerClient,
  blobName: string,
  data: Buffer | Uint8Array | string,
  options: BlobUploadOptions = {},
): Promise<Result<BlobMetadata, BlobError>> {
  const { contentType = "application/octet-stream", metadata, overwrite = true } = options;
  const buffer =
    typeof data === "string" ? Buffer.from(data, "utf-8") : Buffer.from(data);

  return tryCatchAsync(
    async () => {
      const client = container.getBlockBlobClient(blobName);
      const response = await client.uploadData(buffer, {
        blobHTTPHeaders: { blobContentType: contentType },
        metadata: metadata as Record<string, string> | undefined,
        conditions: overwrite ? undefined : { ifNoneMatch: "*" },
      });
      return {
        name: blobName,
        contentLength: buffer.byteLength,
        contentType,
        lastModified: response.lastModified ?? new Date(),
        etag: response.etag ?? "",
        metadata: (metadata as Record<string, string> | undefined) ?? {},
      } satisfies BlobMetadata;
    },
    (cause) => fromAzureError(blobName, cause),
  );
}

/**
 * Blob をダウンロードする（Read）
 *
 * @param container - 対象の ContainerClient
 * @param blobName - Blob 名
 * @returns BlobDownloadResult（成功）または BlobError（失敗）
 */
export async function downloadBlob(
  container: ContainerClient,
  blobName: string,
): Promise<Result<BlobDownloadResult, BlobError>> {
  return tryCatchAsync(
    async () => {
      const client = container.getBlobClient(blobName);
      const response = await client.download();
      if (!response.readableStreamBody) {
        throw new Error("レスポンスストリームが取得できませんでした");
      }
      const content = await streamToBuffer(response.readableStreamBody);
      return {
        content,
        contentType: response.contentType ?? "application/octet-stream",
        contentLength: response.contentLength ?? content.byteLength,
        metadata: (response.metadata as Record<string, string> | undefined) ?? {},
      } satisfies BlobDownloadResult;
    },
    (cause) => fromAzureError(blobName, cause),
  );
}

/**
 * Blob のプロパティ（メタデータ）を取得する（Read）
 *
 * @param container - 対象の ContainerClient
 * @param blobName - Blob 名
 * @returns BlobMetadata（成功）または BlobError（失敗）
 */
export async function getBlobMetadata(
  container: ContainerClient,
  blobName: string,
): Promise<Result<BlobMetadata, BlobError>> {
  return tryCatchAsync(
    async () => {
      const client = container.getBlobClient(blobName);
      const props = await client.getProperties();
      return {
        name: blobName,
        contentLength: props.contentLength ?? 0,
        contentType: props.contentType ?? "application/octet-stream",
        lastModified: props.lastModified ?? new Date(),
        etag: props.etag ?? "",
        metadata: (props.metadata as Record<string, string> | undefined) ?? {},
      } satisfies BlobMetadata;
    },
    (cause) => fromAzureError(blobName, cause),
  );
}

/**
 * Blob を削除する（Delete）
 *
 * @param container - 対象の ContainerClient
 * @param blobName - Blob 名
 * @returns void（成功）または BlobError（失敗）
 */
export async function deleteBlob(
  container: ContainerClient,
  blobName: string,
): Promise<Result<void, BlobError>> {
  return tryCatchAsync(
    async () => {
      await container.getBlobClient(blobName).delete();
    },
    (cause) => fromAzureError(blobName, cause),
  );
}

/**
 * コンテナ内の Blob を一覧取得する（Read）
 *
 * @param container - 対象の ContainerClient
 * @param options - 絞り込みオプション
 * @returns BlobListItem の配列（成功）または BlobError（失敗）
 */
export async function listBlobs(
  container: ContainerClient,
  options: BlobListOptions = {},
): Promise<Result<BlobListItem[], BlobError>> {
  const { prefix, maxResults } = options;

  return tryCatchAsync(
    async () => {
      const items: BlobListItem[] = [];
      const iter = container.listBlobsFlat({ prefix });
      let count = 0;

      for await (const blob of iter) {
        if (maxResults !== undefined && count >= maxResults) break;
        items.push({
          name: blob.name,
          contentLength: blob.properties.contentLength ?? 0,
          contentType: blob.properties.contentType ?? "application/octet-stream",
          lastModified: blob.properties.lastModified ?? new Date(),
        });
        count++;
      }

      return items;
    },
    (cause) => BlobError.unknown(cause),
  );
}

/**
 * Blob が存在するか確認する
 *
 * @param container - 対象の ContainerClient
 * @param blobName - Blob 名
 * @returns 存在すれば true、しなければ false（または BlobError）
 */
export async function blobExists(
  container: ContainerClient,
  blobName: string,
): Promise<Result<boolean, BlobError>> {
  return tryCatchAsync(
    () => container.getBlobClient(blobName).exists(),
    (cause) => fromAzureError(blobName, cause),
  );
}

// ================================================================
// 使用例
// ================================================================

/*
import { isOk, isErr } from "./result";
import {
  createContainerClient,
  uploadBlob,
  downloadBlob,
  getBlobMetadata,
  deleteBlob,
  listBlobs,
  blobExists,
  isNotFoundError,
} from "./azure-blob";

const container = createContainerClient(
  process.env.AZURE_STORAGE_CONNECTION_STRING!,
  "my-container"
);

// --- アップロード ---
const uploadResult = await uploadBlob(
  container,
  "reports/2024/summary.json",
  JSON.stringify({ total: 42 }),
  { contentType: "application/json", metadata: { author: "alice" } }
);
if (isOk(uploadResult)) {
  console.log("etag:", uploadResult.value.etag);
}

// --- ダウンロード ---
const downloadResult = await downloadBlob(container, "reports/2024/summary.json");
if (isOk(downloadResult)) {
  const text = downloadResult.value.content.toString("utf-8");
  console.log(text); // { total: 42 }
}

// --- メタデータ取得 ---
const metaResult = await getBlobMetadata(container, "reports/2024/summary.json");
if (isOk(metaResult)) {
  console.log("lastModified:", metaResult.value.lastModified);
}

// --- 存在確認 ---
const existsResult = await blobExists(container, "reports/2024/summary.json");
if (isOk(existsResult) && existsResult.value) {
  console.log("Blob が存在します");
}

// --- 一覧取得 ---
const listResult = await listBlobs(container, { prefix: "reports/2024/", maxResults: 50 });
if (isOk(listResult)) {
  for (const item of listResult.value) {
    console.log(item.name, item.contentLength);
  }
}

// --- 削除 ---
const deleteResult = await deleteBlob(container, "reports/2024/summary.json");
if (isErr(deleteResult)) {
  const error = deleteResult.error;
  // タグ付きユニオンで型安全にエラーハンドリング（網羅性チェック付き）
  switch (error.kind) {
    case "not-found":
      console.warn(`Blob が見つかりません: ${error.blobName}`);
      break;
    case "unauthorized":
      console.error("認証エラー:", error.message);
      break;
    case "conflict":
      console.error(`競合エラー: ${error.blobName}`);
      break;
    case "container-not-found":
      console.error(`コンテナが見つかりません: ${error.containerName}`);
      break;
    case "network":
      console.error("ネットワークエラー:", error.message);
      break;
    case "unknown":
      console.error("予期しないエラー:", error.cause);
      break;
    default: {
      // 新しいバリアント追加時にコンパイルエラーで検出（項目59）
      const _exhaustive: never = error;
      throw new Error(`未定義のエラー: ${JSON.stringify(_exhaustive)}`);
    }
  }
}
*/
