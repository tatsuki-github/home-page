import { ButtonLink } from '@/components/ui/Button';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'お問い合わせ | 福岡ランナーズ基地',
  description: 'お気軽にお問い合わせください',
};

export default async function ContactPage() {
  return (
    <div className="container max-w-[720px] mx-auto pt-8 md:pt-12 px-4 md:px-6 lg:px-8 pb-16 md:pb-24">
      <main id="main" className="w-full h-auto">
        <Breadcrumbs items={[
          { label: 'ホーム', href: '/' },
          { label: 'お問い合わせ' },
        ]} />
        <ScrollReveal>
          <article
            className="bg-white mt-6 rounded-xl overflow-hidden"
            style={{ boxShadow: 'var(--shadow-lg)' }}
          >
            {/* ヘッダー部 — グリーンアクセント帯 */}
            <div className="bg-[var(--green-600)] px-6 md:px-8 py-5 text-center">
              <h1 className="text-2xl md:text-3xl font-bold mb-1" style={{ color: '#fff' }}>
                お問い合わせ
              </h1>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.8)' }}>お気軽にお問い合わせください</p>
            </div>
            <div className="p-6 md:p-10 leading-relaxed">
              {/* コンテンツエリア */}
              <div className="text-center py-6 md:py-10">
                {/* アイコンコンテナ — Refactoring UI: 丸bg付き */}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[var(--green-50)] mb-5">
                  <span className="text-3xl">✉️</span>
                </div>
                <p className="text-base text-[var(--neutral-600)] mb-8 max-w-md mx-auto">
                  お問い合わせは SNS の DM またはメールよりお願いいたします
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <ButtonLink href="https://x.com/FABproject" external size="lg">
                    X (Twitter)
                  </ButtonLink>
                  <ButtonLink href="https://www.instagram.com/fabpro40/" variant="secondary" external size="lg">
                    Instagram
                  </ButtonLink>
                </div>
                {/* セパレーター */}
                <div className="flex items-center gap-4 my-6 max-w-xs mx-auto">
                  <div className="flex-1 h-px bg-[var(--neutral-200)]" />
                  <span className="text-sm text-[var(--neutral-400)]">または</span>
                  <div className="flex-1 h-px bg-[var(--neutral-200)]" />
                </div>
                {/* メールアドレス */}
                <p className="text-sm text-[var(--neutral-500)] mb-2">メールでのお問い合わせ</p>
                <a
                  href="mailto:withlete.info@gmail.com"
                  className="text-[var(--green-600)] hover:underline font-medium text-base"
                >
                  withlete.info@gmail.com
                </a>
              </div>
            </div>
          </article>
        </ScrollReveal>
      </main>
    </div>
  );
}
