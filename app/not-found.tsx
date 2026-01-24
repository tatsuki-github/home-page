import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '404 - ページが見つかりません | FABPRO',
  description: 'ページが見つかりません',
};

export default function NotFound() {
  return (
    <main id="main" className="container mx-auto mt-20 px-8">
      <div className="text-center py-20">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">404</h1>
        <p className="text-xl mb-8">404.phpを表示しています</p>
        <p className="mb-8">ページが存在しない場合に表示されるメッセージ</p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-[var(--color-green)] text-white rounded-[20px] font-semibold hover:opacity-90 transition-opacity"
        >
          ホームに戻る
        </Link>
      </div>
    </main>
  );
}
