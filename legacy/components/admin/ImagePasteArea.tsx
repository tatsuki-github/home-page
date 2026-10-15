'use client';

import { useRef, useState, useCallback } from 'react';

interface ImagePasteProps {
  onImageInsert: (markdownUrl: string) => void;
}

export function ImagePasteArea({ onImageInsert }: ImagePasteProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const handlePaste = useCallback(
    async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].kind === 'file' && items[i].type.startsWith('image/')) {
          e.preventDefault();
          const file = items[i].getAsFile();
          if (file) {
            await uploadImage(file);
          }
          break;
        }
      }
    },
    []
  );

  const uploadImage = async (file: File) => {
    setIsUploading(true);
    setUploadStatus({ type: null, message: '' });

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'アップロードに失敗しました');
      }

      // Markdown URL を挿入
      if (textareaRef.current) {
        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const before = textarea.value.substring(0, start);
        const after = textarea.value.substring(end);

        textarea.value = `${before}\n${data.markdownUrl}\n${after}`;
        textarea.selectionStart = textarea.selectionEnd =
          start + data.markdownUrl.length + 2;
        textarea.focus({ preventScroll: true });

        // フォームの変更をトリガー
        textarea.dispatchEvent(
          new Event('change', { bubbles: true })
        );
      }

      setUploadStatus({
        type: 'success',
        message: `✅ アップロード完了: ${data.fileName}`,
      });

      // 3秒後にメッセージを消す
      setTimeout(() => {
        setUploadStatus({ type: null, message: '' });
      }, 3000);
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: `❌ ${error instanceof Error ? error.message : 'アップロードに失敗しました'}`,
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.currentTarget.files;
      if (files && files.length > 0) {
        uploadImage(files[0]);
        e.currentTarget.value = '';
      }
    },
    []
  );

  return (
    <div className="relative">
      {/* 非表示のファイル入力 */}
      <input
        type="file"
        accept="image/*"
        onChange={handleFileInput}
        className="hidden"
        id="image-file-input"
        disabled={isUploading}
      />

      {/* 画像ペースト情報バー */}
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor="image-file-input" className="text-xs text-zinc-600 dark:text-zinc-400">
          💡 画像をコピペして挿入、またはクリックして選択
        </label>
        {isUploading && <span className="text-xs text-blue-600 dark:text-blue-400">アップロード中...</span>}
      </div>

      {/* ステータスメッセージ */}
      {uploadStatus.type && (
        <div
          className={`mb-2 rounded px-3 py-2 text-xs font-medium transition-opacity ${
            uploadStatus.type === 'success'
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}
        >
          {uploadStatus.message}
        </div>
      )}

      {/* ref をここに渡す（render props を想定） */}
      <div data-paste-area data-ref={JSON.stringify(textareaRef)} />
    </div>
  );
}

export function attachImagePasteListener(
  textareaElement: HTMLTextAreaElement,
  onUpload: (markdownUrl: string) => void
) {
  const handlePaste = async (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === 'file' && items[i].type.startsWith('image/')) {
        e.preventDefault();
        const file = items[i].getAsFile();
        if (file) {
          try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload-image', {
              method: 'POST',
              body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
              throw new Error(data.error || 'アップロードに失敗しました');
            }

            // 親側でステート更新・挿入を行う
            onUpload(data.markdownUrl);
          } catch (error) {
            console.error('Upload error:', error);
            alert(`アップロードに失敗しました: ${error instanceof Error ? error.message : ''}`);
          }
        }
        break;
      }
    }
  };

  textareaElement.addEventListener('paste', handlePaste);

  return () => {
    textareaElement.removeEventListener('paste', handlePaste);
  };
}
