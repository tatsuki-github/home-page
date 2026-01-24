import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'お問い合わせ | FABPRO',
  description: 'お気軽にお問い合わせください',
};

export default async function ContactPage() {
  return (
    <div className="container max-w-[980px] mx-auto mt-[120px]">
      <main className="main w-full h-auto">
        <div className="main__breadcrumbs bg-[var(--color-white)] p-3 shadow-[2px_2px_4px_rgba(0,0,0,0.2)]">
          テキスト
        </div>
        <article className="main__article bg-[var(--color-white)] mt-5 shadow-[2px_2px_4px_rgba(0,0,0,0.2)]">
          <div className="main__article--title p-5 text-center">
            <h1 className="mt-3 text-xl">お問い合わせ</h1>
            <p className="text-sm mt-5">お気軽にお問い合わせください</p>
          </div>
          <div className="main__article--contents p-5 leading-[2em]">
            {/* ここにコンテンツを追加 */}
          </div>
        </article>
      </main>
    </div>
  );
}
