import { NoteStyleEditor } from '@/components/admin/note-editor/NoteStyleEditor';
import { requireAuth } from '@/lib/auth/session';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '新規記事作成',
  description: '新しい記事を作成',
};

export default async function NewPostPage() {
  // セッション確認（未認証の場合は自動リダイレクト）
  await requireAuth();

  return <NoteStyleEditor />;
}

