import { requireAuth } from '@/lib/auth/session';
import { MarkdownGuide } from '@/components/admin/markdown-guide/MarkdownGuide';

export const metadata = {
  title: 'マークダウン記法ガイド | 管理画面',
};

export default async function MarkdownGuidePage() {
  await requireAuth();

  return (
    <main style={{ minHeight: '100vh', background: 'white' }}>
      <MarkdownGuide />
    </main>
  );
}
