import { ButtonLink } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'お問い合わせ | FABPRO',
  description: 'お気軽にお問い合わせください',
};

export default async function ContactPage() {
  return (
    <div className="container max-w-[720px] mx-auto mt-12 md:mt-16 px-4 md:px-6">
      <main className="w-full h-auto">
        <article
          className="bg-[var(--neutral-50)] mt-5 rounded-lg overflow-hidden"
          style={{ boxShadow: 'var(--shadow-lg)' }}
        >
          <div className="p-6 md:p-10 text-center border-b border-[var(--neutral-200)]">
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--neutral-900)] mb-2">
              お問い合わせ
            </h1>
            <p className="text-sm text-[var(--neutral-400)]">お気軽にお問い合わせください</p>
          </div>
          <div className="p-6 md:p-10 leading-relaxed">
            {/* コンテンツエリア */}
            <div className="text-center py-12">
              <div className="text-5xl mb-4">✉️</div>
              <p className="text-base text-[var(--neutral-600)] mb-6">
                お問い合わせは SNS の DM よりお願いいたします
              </p>
              <div className="flex justify-center gap-4">
                <ButtonLink href="https://x.com/FABproject" external>
                  X (Twitter)
                </ButtonLink>
                <ButtonLink href="https://www.instagram.com/fabpro40/" variant="secondary" external>
                  Instagram
                </ButtonLink>
              </div>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
