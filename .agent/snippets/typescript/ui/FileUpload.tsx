/**
 * FileUpload — ファイルアップロード（ドラッグ＆ドロップ対応）
 *
 * 設計原則（Refactoring UI §3-1 デフォルトの強化 / §3-3 空の状態）:
 * - 空の状態にはアイコン + 説明テキストで操作を促す
 * - ドラッグホバーで視覚的フィードバック（ボーダー色変更 + 背景色）
 * - ファイルサイズ / 許可拡張子のバリデーション表示
 * - アクセシビリティ: input[type=file] を視覚的に隠しラベルで紐付け
 */

import {
  DragEvent,
  useId,
  useRef,
  useState,
} from "react";

interface FileUploadProps {
  /** 許可する MIME タイプ（例: "image/*,.pdf"） */
  accept?: string;
  multiple?: boolean;
  /** 最大ファイルサイズ（バイト） */
  maxSize?: number;
  onFiles: (files: File[]) => void;
  disabled?: boolean;
  error?: string;
  className?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUpload({
  accept,
  multiple = false,
  maxSize,
  onFiles,
  disabled = false,
  error,
  className = "",
}: FileUploadProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function validate(files: File[]): File[] {
    if (maxSize) {
      const oversized = files.filter((f) => f.size > maxSize);
      if (oversized.length > 0) {
        setLocalError(
          `ファイルサイズが${formatFileSize(maxSize)}を超えています: ${oversized.map((f) => f.name).join(", ")}`
        );
        return files.filter((f) => f.size <= maxSize);
      }
    }
    setLocalError(null);
    return files;
  }

  function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = validate(Array.from(fileList));
    if (files.length > 0) onFiles(files);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    handleFiles(e.dataTransfer.files);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!disabled) setDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
  }

  const displayError = error || localError;

  return (
    <div className={className}>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="ファイルをアップロード"
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-describedby={displayError ? errorId : undefined}
        className={[
          "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8",
          "transition-colors duration-150 cursor-pointer",
          dragging
            ? "border-blue-500 bg-blue-50"
            : "border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100",
          disabled ? "opacity-50 cursor-not-allowed" : "",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* アップロードアイコン */}
        <div className={[
          "rounded-full p-3",
          dragging ? "bg-blue-100" : "bg-slate-200",
        ].join(" ")}>
          <svg
            className={[
              "h-6 w-6",
              dragging ? "text-blue-600" : "text-slate-500",
            ].join(" ")}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
        </div>

        {/* テキスト */}
        <div className="text-center">
          <p className="text-sm text-slate-700">
            <span className="font-semibold text-blue-600">ファイルを選択</span>
            {" "}またはドラッグ＆ドロップ
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {accept ? `対応形式: ${accept}` : "すべてのファイル形式"}
            {maxSize ? ` — 最大 ${formatFileSize(maxSize)}` : ""}
          </p>
        </div>

        {/* 隠し input */}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
          tabIndex={-1}
        />
      </div>

      {/* エラー */}
      {displayError && (
        <p id={errorId} className="mt-2 text-sm text-red-600" role="alert">
          {displayError}
        </p>
      )}
    </div>
  );
}

// 使用例:
// <FileUpload
//   accept="image/*,.pdf"
//   multiple
//   maxSize={5 * 1024 * 1024}
//   onFiles={(files) => console.log(files)}
// />
