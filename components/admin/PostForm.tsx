'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { PostFormData } from '@/types/post';
import { createPost, updatePost } from '@/app/actions/posts';
import { FormField } from '@/components/ui/FormField';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Button } from '@/components/ui/Button';

interface PostFormProps {
  initialData?: PostFormData;
  originalSlug?: string;
}

export function PostForm({ initialData, originalSlug }: PostFormProps) {
  const isEdit = !!initialData && !!originalSlug;

  // useActionState用にアクション関数をラップ
  const createAction = async (
    prevState: { error?: string } | undefined,
    formData: FormData
  ) => {
    return createPost(prevState, formData);
  };

  const updateAction = async (
    prevState: { error?: string } | undefined,
    formData: FormData
  ) => {
    return updatePost(originalSlug!, prevState, formData);
  };

  const action = isEdit ? updateAction : createAction;

  const [state, formAction, isPending] = useActionState(action, undefined);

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

      <FormField
        label="本文 (Markdown)"
        name="content"
        type="textarea"
        required
        rows={24}
        defaultValue={initialData?.content}
        disabled={isPending}
        inputClassName="font-mono text-sm resize-y"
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
