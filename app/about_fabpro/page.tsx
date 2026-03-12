import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '福岡ランナーズ基地について | 福岡ランナーズ基地',
  description: '福岡の陸上競技・ランニング情報サイト 福岡ランナーズ基地 の紹介。コンセプト・スタッフ・運営団体 Withlete について。',
};

/* ─── スタッフデータ ─── */
const STAFF = [
  {
    name: 'あすき',
    role: '',
    image: '',
    bio: '',
  },
  {
    name: 'まきし',
    role: '',
    image: '',
    bio: '',
  },
  {
    name: 'たつき',
    role: '',
    image: '',
    bio: '',
  },
  {
    name: 'なぎさ',
    role: '',
    image: '',
    bio: '',
  },
] as const;

/* ─── セクション見出し — アクセントボーダー左 + 背景
   h2 に変更し globals.css の h2 { text-align:center; margin: 0 auto } を打ち消す ─── */
function SectionHeading({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="font-bold text-white rounded-lg border-l-4"
      style={{
        fontSize: 'var(--text-lg)',
        padding: 'var(--space-3) var(--space-6)',
        marginTop: 0,
        marginRight: 0,
        marginBottom: 'var(--space-8)',
        marginLeft: 0,
        backgroundColor: 'var(--green-500)',
        borderLeftColor: 'var(--green-800)',
        textAlign: 'left',  /* globals.css h2 { text-align:center } を上書き */
      }}
    >
      {children}
    </h2>
  );
}

export default async function AboutFabproPage() {
  return (
    <div
      className="container mx-auto max-w-4xl px-4 md:px-6 lg:px-8"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}
    >
      <Breadcrumbs items={[
        { label: 'ホーム', href: '/' },
        { label: '福岡ランナーズ基地について' },
      ]} />
      <main id="main" className="w-full">
        <article
          className="bg-[var(--neutral-50)] rounded-lg overflow-hidden"
          style={{ boxShadow: 'var(--shadow-lg)' }}
        >
          {/* ─── ヘッダー — ロゴ(LCP)→タイトルの順で視覚的優先度を正す ─── */}
          <ScrollReveal>
            <div className="text-center" style={{ padding: 'var(--space-12) var(--space-8)' }}>
              <Image
                src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.jpg"
                alt="FABPRO ロゴ"
                width={400}
                height={400}
                priority
                className="w-[50%] max-w-[280px] h-auto mx-auto rounded-lg"
                sizes="(max-width: 768px) 50vw, 280px"
                style={{ marginBottom: 'var(--space-6)' }}
              />
              <h1
                className="font-bold text-[var(--neutral-900)]"
                style={{ fontSize: 'var(--text-3xl)' }}
              >
                福岡ランナーズ基地について
              </h1>
            </div>
          </ScrollReveal>

          {/* ─── コンテンツ ─── */}
          <div className="px-6 md:px-8 lg:px-12" style={{ paddingBottom: 'var(--space-16)' }}>

            {/* ─── コンセプト — 引用風の強調表現 (Von Restorff) ─── */}
            <ScrollReveal>
              <section
                aria-labelledby="heading-concept"
                style={{ marginBottom: 'var(--space-16)' }}
              >
                <SectionHeading id="heading-concept">コンセプト</SectionHeading>
                {/* 横パディングを大きく取り、引用符との重なりを防止 */}
                <blockquote
                  className="relative text-center rounded-lg"
                  style={{
                    padding: 'var(--space-8) var(--space-12)',
                    backgroundColor: 'var(--green-50)',
                  }}
                >
                  <span
                    className="absolute top-3 left-4 leading-none select-none"
                    style={{ color: 'var(--green-200)', fontSize: 'var(--text-5xl)' }}
                    aria-hidden="true"
                  >
                    &ldquo;
                  </span>
                  <p
                    className="font-semibold leading-relaxed text-[var(--neutral-900)] relative"
                    style={{ fontSize: 'var(--text-xl)' }}
                  >
                    福岡の陸上競技・ランニング情報をまるっと詰め込んだ
                    <br className="hidden md:block" />
                    「かゆいところ」にも手が届くサイト
                  </p>
                  <span
                    className="absolute bottom-3 right-4 leading-none select-none"
                    style={{ color: 'var(--green-200)', fontSize: 'var(--text-5xl)' }}
                    aria-hidden="true"
                  >
                    &rdquo;
                  </span>
                </blockquote>
              </section>
            </ScrollReveal>

            {/* ─── このサイトを作った理由 ─── */}
            <ScrollReveal delay={1}>
              <section
                aria-labelledby="heading-why"
                style={{ marginBottom: 'var(--space-16)' }}
              >
                <SectionHeading id="heading-why">このサイトを作った理由</SectionHeading>
                <div className="text-[var(--neutral-700)]" style={{ fontSize: 'var(--text-base)' }}>
                  <p className="leading-[1.9]" style={{ marginBottom: 'var(--space-6)' }}>
                    陸上競技協会のサイトやSNSでたくさんの陸上競技・ランニングに関する情報を日々入手することができるようになりました。
                    それは本当に便利で、たくさんの有名アスリートや違う県に住むランナーを身近に感じることができるようになっています。
                    でも、
                  </p>
                  {/* 強調ブロック — アクセントボーダーカード (Von Restorff) */}
                  <div
                    className="rounded-lg border-l-4"
                    style={{
                      padding: 'var(--space-6)',
                      marginBottom: 'var(--space-6)',
                      backgroundColor: 'var(--green-50)',
                      borderLeftColor: 'var(--green-400)',
                    }}
                  >
                    <p className="font-bold text-[var(--neutral-900)] leading-[1.9]">
                      もっともっと身近な情報があったらいいな。
                      <br />
                      何なら、福岡の人のためにしかならないくらい、
                      <br />
                      福岡の陸上競技情報が詰まったサイトがあったらいいな。
                    </p>
                  </div>
                  <p className="leading-[1.9]" style={{ marginBottom: 'var(--space-6)' }}>
                    という気持ちが強くなり、このサイトを作ることになりました。
                    自分の知っている選手が取り上げられていたり、自分の知っているランニングコースが取り上げられていたり、福岡で陸上競技・ランニングを楽しむすべての方に寄り添った情報を発信する場にしていきます。
                  </p>
                  <p className="leading-[1.9]">
                    まだまだ情報が足りていません。
                    皆さんで一緒にこのサイトを作り上げていくことを目指しています。
                  </p>
                </div>
              </section>
            </ScrollReveal>

            {/* ─── スタッフ紹介 — カードエレベーション + アクセントボーダー ─── */}
            <section
              aria-labelledby="heading-staff"
              style={{ marginBottom: 'var(--space-16)' }}
            >
              <ScrollReveal>
                <SectionHeading id="heading-staff">スタッフ紹介</SectionHeading>
              </ScrollReveal>
              <div role="list" className="flex flex-col" style={{ gap: 'var(--space-6)' }}>
                {STAFF.map((member, i) => (
                  <ScrollReveal key={member.name} delay={Math.min(i, 4) as 0 | 1 | 2 | 3 | 4}>
                    <div
                      role="listitem"
                      className="group grid grid-cols-1 md:grid-cols-[clamp(100px,25%,160px)_1fr] items-start md:items-center rounded-lg border-l-4 link-card-shadow"
                      style={{
                        gap: 'var(--space-4)',
                        padding: 'var(--space-4)',
                        backgroundColor: 'var(--neutral-50)',
                        borderLeftColor: 'var(--green-400)',
                      }}
                    >
                      {/* UGC 画像 — ring でにじみ防止 + モバイル円形アバター */}
                      <div className="relative w-28 h-28 md:w-full md:h-auto md:aspect-square mx-auto md:mx-0 rounded-full md:rounded-lg overflow-hidden ring-1 ring-black/5 bg-[var(--neutral-200)] flex items-center justify-center">
                        {member.image ? (
                          <Image
                            src={member.image}
                            alt={`${member.name}のプロフィール写真`}
                            fill
                            sizes="(max-width: 768px) 112px, 160px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="text-3xl text-[var(--neutral-400)]" aria-hidden="true">👤</span>
                        )}
                      </div>
                      {/* テキスト — モバイルは中央揃え、デスクトップは左揃え */}
                      <div className="text-center md:text-left">
                        {/* Primary: 名前 — 大きく・濃く・太く */}
                        <p
                          className="font-bold text-[var(--neutral-900)]"
                          style={{ fontSize: 'var(--text-lg)', marginBottom: '2px' }}
                        >
                          {member.name}
                        </p>
                        {/* Tertiary: 役割 — 小さく・薄く */}
                        <p
                          className="font-medium tracking-wide uppercase"
                          style={{
                            color: 'var(--green-600)',
                            fontSize: 'var(--text-xs)',
                            marginBottom: 'var(--space-3)',
                          }}
                        >
                          {member.role}
                        </p>
                        {/* Secondary: 紹介文 — 標準サイズ・中間色 */}
                        <p
                          className="leading-relaxed text-[var(--neutral-600)]"
                          style={{ fontSize: 'var(--text-sm)' }}
                        >
                          {member.bio}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </section>

            {/* ─── FABPROについて — CTA 付きプロモカード ─── */}
            <ScrollReveal delay={2}>
              <section
                aria-labelledby="heading-fabpro"
                style={{ marginBottom: 'var(--space-8)' }}
              >
                <SectionHeading id="heading-fabpro">福岡ランナーズ基地について</SectionHeading>
                <div
                  className="grid grid-cols-1 md:grid-cols-[clamp(120px,30%,180px)_1fr] items-start rounded-lg"
                  style={{
                    gap: 'var(--space-6)',
                    padding: 'var(--space-6)',
                    backgroundColor: 'var(--green-50)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  {/* ロゴ — ring でにじみ防止 */}
                  <div className="relative w-32 h-32 md:w-full md:h-auto md:aspect-square mx-auto md:mx-0 rounded-lg overflow-hidden ring-1 ring-black/5">
                    <Image
                      src="https://fukuokarunning.blob.core.windows.net/images/fab_newlogo_02-300x300.jpg"
                      alt="FABPRO ロゴ"
                      fill
                      sizes="(max-width: 768px) 128px, 180px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col" style={{ gap: 'var(--space-3)' }}>
                    {/* Primary: プロジェクト名 */}
                    <p className="text-[var(--neutral-900)] leading-relaxed" style={{ fontSize: 'var(--text-lg)' }}>
                      陸上団体「Withlete」が運営するプロジェクト
                      <br />
                      <strong style={{ fontSize: 'var(--text-xl)' }}>FABPRO（福岡アスリートビックバンプロジェクト）</strong>
                    </p>
                    {/* Secondary: 説明文 */}
                    <p className="leading-relaxed text-[var(--neutral-600)]" style={{ fontSize: 'var(--text-sm)' }}>
                      福岡で陸上競技・ランニングを楽しむ人たちの輪をつくるきっかけとなるビックバンを起こすべく活動中！
                    </p>
                    <p className="leading-relaxed text-[var(--neutral-600)]" style={{ fontSize: 'var(--text-sm)' }}>
                      月一回の練習会の実施や運動会などのイベントの企画・運営を行っています。
                    </p>
                    <p className="leading-relaxed text-[var(--neutral-600)]" style={{ fontSize: 'var(--text-sm)' }}>
                      福岡ランナーズ基地はそんな私たちがつくる福岡陸上情報サイトです！
                    </p>
                    {/* CTA — ButtonLink コンポーネント */}
                    <div style={{ paddingTop: 'var(--space-3)' }}>
                      <ButtonLink
                        href="/withlete"
                        variant="secondary"
                        style={{ color: 'var(--green-700)', borderColor: 'var(--green-600)' }}
                      >
                        Withleteが取り組む活動 →
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </section>
            </ScrollReveal>

            {/* ─── Peak-End Rule: ポジティブな終了体験 ─── */}
            <ScrollReveal delay={2}>
              <section
                aria-label="コール・トゥ・アクション"
                className="text-center rounded-lg"
                style={{ padding: 'var(--space-8)', backgroundColor: 'var(--green-50)' }}
              >
                <p
                  className="font-semibold text-[var(--neutral-800)]"
                  style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-4)' }}
                >
                  一緒に福岡のランニングシーンを盛り上げませんか？
                </p>
                <div className="flex flex-col sm:flex-row justify-center" style={{ gap: 'var(--space-3)' }}>
                  <ButtonLink href="/contact" variant="accent" size="lg">
                    お問い合わせ →
                  </ButtonLink>
                  <ButtonLink href="/runspot" variant="secondary" size="lg">
                    ランスポットを探す
                  </ButtonLink>
                </div>
              </section>
            </ScrollReveal>

          </div>
        </article>
      </main>
    </div>
  );
}
