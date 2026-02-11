'use client';

import React, { useActionState, useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { PostFormData } from '@/types/post';
import { createPost, updatePost } from '@/app/actions/posts';
import type { ActionResult } from '@/app/actions/posts';
import { FormField } from '@/components/ui/FormField';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Button } from '@/components/ui/Button';
import { attachImagePasteListener } from '@/components/admin/ImagePasteArea';
import { markdownToHtml } from '@/lib/markdown';
import { ImagePicker } from '@/components/admin/ImagePicker';

interface PostFormProps {
  initialData?: PostFormData;
  originalSlug?: string;
}

export function PostForm({ initialData, originalSlug }: PostFormProps) {
  const isEdit = !!initialData && !!originalSlug;
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [uploadStatus, setUploadStatus] = React.useState<string>('');
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [content, setContent] = useState<string>(initialData?.content || '');
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  // useActionState用にアクション関数をラップ
  const createAction = async (
    prevState: ActionResult | null,
    formData: FormData
  ): Promise<ActionResult> => {
    return createPost(prevState, formData);
  };

  const updateAction = async (
    prevState: ActionResult | null,
    formData: FormData
  ): Promise<ActionResult> => {
    return updatePost(originalSlug!, prevState, formData);
  };

  const action = isEdit ? updateAction : createAction;

  const [state, formAction, isPending] = useActionState<ActionResult | null, FormData>(action, null);

  // 画像ペースト機能を設定
  useEffect(() => {
    const textarea = contentTextareaRef.current;
    if (!textarea) return;

    const cleanup = attachImagePasteListener(textarea, (markdownUrl) => {
      // カーソル位置に Markdown を挿入して state を更新
      const start = textarea.selectionStart ?? content.length;
      const end = textarea.selectionEnd ?? content.length;
      const before = content.substring(0, start);
      const after = content.substring(end);
      const next = `${before}\n${markdownUrl}\n${after}`;
      setContent(next);

      setUploadStatus(`✅ アップロード完了`);
      setTimeout(() => setUploadStatus(''), 3000);
    });

    return cleanup;
  }, []);

  // プレビュー生成
  useEffect(() => {
    let isMounted = true;
    const generate = async () => {
      if (activeTab !== 'preview') return;
      setIsPreviewLoading(true);
      try {
        const html = await markdownToHtml(content || '');
        if (isMounted) setPreviewHtml(html);
      } finally {
        if (isMounted) setIsPreviewLoading(false);
      }
    };
    generate();
    return () => {
      isMounted = false;
    };
  }, [activeTab, content]);

  return (
    <form action={formAction} className="space-y-8">
      {/* コントラスト: エラーメッセージを強調 */}
      {state?.error && <ErrorMessage message={state.error} />}

      {/* 反復: 一貫したフォームフィールドスタイル */}
      <FormField
        label="タイトル"
        name="title"
        type="text"
        required
        defaultValue={initialData?.title}
        disabled={isPending}
      />

      <FormField
        label="Slug"
        name="slug"
        type="text"
        required
        pattern="[a-z0-9-]+"
        defaultValue={initialData?.slug}
        disabled={isPending}
        labelClassName="normal-case"
        inputClassName="font-mono text-sm"
      >
        <span className="ml-2 text-xs font-normal normal-case text-zinc-500 dark:text-zinc-500">
          (英数字とハイフンのみ)
        </span>
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* 近接: 関連フィールドをグループ化 */}
        <FormField
          label="日付"
          name="date"
          type="date"
          required
          defaultValue={initialData?.date || new Date().toISOString().split('T')[0]}
          disabled={isPending}
        />

        <FormField
          label="抜粋"
          name="excerpt"
          type="textarea"
          rows={2}
          defaultValue={initialData?.excerpt}
          disabled={isPending}
          inputClassName="resize-none"
        />
      </div>

      {/* タブ切り替え */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setActiveTab('edit')}
          className={`px-3 py-2 text-sm font-medium rounded-t-md ${
            activeTab === 'edit'
              ? 'bg-zinc-100 dark:bg-zinc-800 text-black dark:text-zinc-50'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-100'
          }`}
        >
          編集
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('preview')}
          className={`px-3 py-2 text-sm font-medium rounded-t-md ${
            activeTab === 'preview'
              ? 'bg-zinc-100 dark:bg-zinc-800 text-black dark:text-zinc-50'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-100'
          }`}
        >
          プレビュー
        </button>
      </div>

      {activeTab === 'edit' ? (
        <div className="space-y-2">
          <FormField
          label="本文 (Markdown)"
          name="content"
          type="textarea"
          required
          rows={24}
          value={content}
          disabled={isPending}
          inputClassName="font-mono text-sm resize-y"
          ref={contentTextareaRef}
          onChange={(e) => setContent((e.target as HTMLTextAreaElement).value)}
        >
          <div className="mt-2 space-y-2">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              💡 画像をコピペして挿入できます
            </p>
            <div className="flex justify-end">
              <Button type="button" size="sm" onClick={() => setPickerOpen(true)}>
                画像を選択して挿入
              </Button>
            </div>
            {uploadStatus && (
              <p className="text-xs font-medium text-green-600 dark:text-green-400">
                {uploadStatus}
              </p>
            )}
          </div>
        </FormField>
        </div>
      ) : (
        <div className="rounded-md border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-900">
          {isPreviewLoading ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">プレビュー生成中...</p>
          ) : (
            <div
              className="prose dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          )}
          {/* フォーム送信用のhidden入力 */}
          <input type="hidden" name="content" value={content} />
        </div>
      )}

      <ImagePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(markdownUrl) => {
          const textarea = contentTextareaRef.current;
          if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const before = content.substring(0, start);
            const after = content.substring(end);
            const next = `${before}\n${markdownUrl}\n${after}`;
            setContent(next);
          } else {
            setContent((prev) => `${prev}\n${markdownUrl}`);
          }
          setPickerOpen(false);
        }}
      />

      {/* 整列: ボタンを右揃え */}
      <div className="flex items-center justify-end gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
        {isEdit && (
          <Link
            href={`/posts/${encodeURIComponent(originalSlug!)}`}
            className="px-5 py-2.5 border-2 border-zinc-300 dark:border-zinc-700 rounded-lg font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all duration-200"
          >
            キャンセル
          </Link>
        )}
        {/* コントラスト: 主要アクションを強調 */}
        <Button type="submit" isLoading={isPending} size="md">
          {isEdit ? '更新' : '作成'}
        </Button>
      </div>
    </form>
  );
}
