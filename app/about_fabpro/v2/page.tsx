import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FABPRO.jpについて | FABPRO',
  description: '福岡の陸上競技・ランニング情報サイト FABPRO.jp の紹介。コンセプト・スタッフ・運営団体 Withlete について。',
};

/* ─── スタッフデータ ─── */
const STAFF = [
  {
    name: 'まきし',
    role: 'サイトプロジェクトリーダー',
    image: 'https://fukuokarunning.blob.core.windows.net/images/DSC04135_edited-300x256.jpg',
    bio: '得意のデザイン分野を担当するとともに、現在も市民ランナーとして真剣に競技に向き合っている。その経験や知識を活かして、高いレベルのランナーにも有用な記事の投稿を行っていく。',
  },
  {
    name: 'たつき',
    role: 'サイトプログラマー',
    image: 'https://fukuokarunning.blob.core.windows.net/images/IMG_3796-e1656307603132.jpg',
    bio: 'エンジニアでプログラミングを得意とし、このサイトの開設のメインを担当。800mを得意としており、出身中学校の陸上部の外部コーチを務めるなど、陸上競技を楽しみながら、かつ速くなる方法を日々模索している。',
  },
  {
    name: 'みずき',
    role: 'サイトデザイナー',
    image: 'https://fukuokarunning.blob.core.windows.net/images/S__39387164_edited.jpg',
    bio: 'まきしとともにサイトのデザインを担当。自身は学生時代、短距離からハードル、幅跳びまで広く競技に取り組んでいたが、今はたまーにジョギングする程度。ゆるーく走る楽しさをサイトを通して伝えていく。',
  },
  {
    name: 'おかべ',
    role: 'ライターリーダー',
    image: 'https://fukuokarunning.blob.core.windows.net/images/DSC06585-1-1024x1024.jpg',
    bio: '社会人ランナー。学生のキャリア支援に関心を持ち、現在はその分野に関わる仕事を行っている。それと同時に大の陸上ファンで、暇さえあれば競技場に足を運んでいる。福岡ランナーの情報にも精通しているため、地域密着型サイト作成に大きく貢献してくれそう。',
  },
  {
    name: 'あすき',
    role: 'Withlete代表',
    image: 'https://fukuokarunning.blob.core.windows.net/images/DSC06475-1-1024x1024.jpg',
    bio: '本サイトの発起人でありFABPROのアイドル。トラックレースからマラソン、クロスカントリーまで幅広くこなす。企画の考案、実施を行うことが多く、このサイトでも身体を張った情報収集が期待されている。',
  },
] as const;

/* ─── 誕生背景のステップデータ ─── */
const WHY_STEPS = [
  {
    num: '01',
    heading: '身近な情報が欲しかった',
    body: '陸上競技協会のサイトやSNSでたくさんの情報を得られるようになりました。でも、もっともっと身近な、福岡のための情報がほしいと感じていました。',
  },
  {
    num: '02',
    heading: '福岡専門のサイトを作ろう',
    body: '自分の知っている選手が取り上げられ、自分の知っているコースが掲載される。福岡で陸上競技・ランニングを楽しむすべての方に寄り添ったサイトを目指しました。',
  },
  {
    num: '03',
    heading: 'みんなで一緒に育てる',
    body: 'まだまだ情報が足りていません。皆さんで一緒にこのサイトを作り上げていくことを目指しています。あなたの情報・経験もぜひ教えてください。',
  },
] as const;

/* ─── セクションナビゲーション ─── */
function SectionNav() {
  const links = [
    { href: '#concept', label: 'コンセプト' },
    { href: '#why', label: '誕生の背景' },
    { href: '#staff', label: 'スタッフ' },
    { href: '#fabpro', label: 'FABPROとは' },
  ];
  return (
    <nav
      aria-label="ページ内ナビゲーション"
      className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b"
      style={{ borderColor: 'var(--neutral-200)' }}
    >
      <ul className="container mx-auto max-w-4xl flex overflow-x-auto" style={{ gap: 'var(--space-1)' }}>
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              className="block whitespace-nowrap font-medium transition-colors hover:text-[var(--green-600)]"
              style={{
                padding: 'var(--space-3) var(--space-4)',
                fontSize: 'var(--text-sm)',
                color: 'var(--neutral-600)',
              }}
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default async function AboutFabproV2Page() {
  return (
    <>
      {/* ─── ヒーローバナー ─── */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--green-800) 0%, var(--green-600) 50%, var(--green-500) 100%)',
          paddingTop: 'var(--space-16)',
          paddingBottom: 'var(--space-16)',
        }}
      >
        {/* 装飾円 */}
        <span
          aria-hidden="true"
          className="absolute -top-16 -right-16 rounded-full opacity-10"
          style={{ width: '320px', height: '320px', background: 'var(--green-300)' }}
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-12 -left-12 rounded-full opacity-10"
          style={{ width: '240px', height: '240px', background: 'var(--green-400)' }}
        />

        <div className="relative container mx-auto max-w-4xl px-4 md:px-6 lg:px-8 text-center">
          <div className="mx-auto mb-6 relative w-24 h-24 rounded-full overflow-hidden ring-4 ring-white/30">
            <Image
              src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.jpg"
              alt="FABPRO ロゴ"
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
          <h1
            className="font-bold text-white"
            style={{ fontSize: 'var(--text-4xl)', marginBottom: 'var(--space-3)' }}
          >
            FABPRO.jpについて
          </h1>
          <p className="text-white/80" style={{ fontSize: 'var(--text-base)' }}>
            福岡の陸上競技・ランニング情報をまるっと詰め込んだサイト
          </p>
        </div>
      </div>

      {/* ─── セクションナビ ─── */}
      <SectionNav />

      <div className="container mx-auto max-w-4xl px-4 md:px-6 lg:px-8" style={{ paddingBottom: 'var(--space-24)' }}>
        <div style={{ paddingTop: 'var(--space-4)' }}>
          <Breadcrumbs items={[
            { label: 'ホーム', href: '/' },
            { label: 'FABPRO.jpについて', href: '/about_fabpro' },
            { label: '案2' },
          ]} />
        </div>

        <main id="main">
          {/* ─── コンセプト ─── */}
          <section id="concept" style={{ paddingTop: 'var(--space-16)', marginBottom: 'var(--space-16)' }}>
            <ScrollReveal>
              <p
                className="font-semibold text-center"
                style={{ color: 'var(--green-600)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}
              >
                Concept
              </p>
              <h2
                className="font-bold text-center"
                style={{ fontSize: 'var(--text-3xl)', color: 'var(--neutral-900)', marginBottom: 'var(--space-12)' }}
              >
                福岡のランナーのための
                <br />
                「かゆいところ」に手が届くサイト
              </h2>

              {/* 2カラムで特徴を並べる */}
              <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 'var(--space-4)' }}>
                {[
                  { icon: '📍', label: '地域密着', desc: '福岡の陸上競技・ランニングに特化した情報を発信' },
                  { icon: '🏃', label: '競技者目線', desc: '現役ランナーが運営。本当に必要な情報を届ける' },
                  { icon: '🤝', label: '一緒に作る', desc: 'みんなで育てるコミュニティサイトを目指して' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="text-center rounded-xl"
                    style={{ padding: 'var(--space-8) var(--space-6)', backgroundColor: 'var(--green-50)' }}
                  >
                    <div style={{ fontSize: 'var(--text-4xl)', marginBottom: 'var(--space-3)' }}>{item.icon}</div>
                    <p className="font-bold" style={{ color: 'var(--neutral-900)', fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
                      {item.label}
                    </p>
                    <p className="leading-relaxed" style={{ color: 'var(--neutral-600)', fontSize: 'var(--text-sm)' }}>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </section>

          {/* ─── 誕生の背景 — 番号付きステップ ─── */}
          <section id="why" style={{ marginBottom: 'var(--space-16)' }}>
            <ScrollReveal>
              <p
                className="font-semibold text-center"
                style={{ color: 'var(--green-600)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}
              >
                Our Story
              </p>
              <h2
                className="font-bold text-center"
                style={{ fontSize: 'var(--text-3xl)', color: 'var(--neutral-900)', marginBottom: 'var(--space-12)' }}
              >
                このサイトを作った理由
              </h2>
            </ScrollReveal>

            <div className="flex flex-col" style={{ gap: 'var(--space-6)' }}>
              {WHY_STEPS.map((step, i) => (
                <ScrollReveal key={step.num} delay={Math.min(i, 4) as 0 | 1 | 2 | 3 | 4}>
                  <div
                    className="grid grid-cols-[auto_1fr] rounded-xl overflow-hidden"
                    style={{ boxShadow: 'var(--shadow-sm)' }}
                  >
                    {/* 番号タブ */}
                    <div
                      className="flex items-center justify-center font-bold text-white"
                      style={{
                        width: '72px',
                        backgroundColor: 'var(--green-600)',
                        fontSize: 'var(--text-2xl)',
                        padding: 'var(--space-6)',
                      }}
                    >
                      {step.num}
                    </div>
                    {/* テキスト */}
                    <div
                      style={{
                        padding: 'var(--space-6)',
                        backgroundColor: 'var(--neutral-50)',
                      }}
                    >
                      <p className="font-bold" style={{ color: 'var(--neutral-900)', fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
                        {step.heading}
                      </p>
                      <p className="leading-relaxed" style={{ color: 'var(--neutral-600)', fontSize: 'var(--text-sm)' }}>
                        {step.body}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>

          {/* ─── スタッフ紹介 — 2カラムグリッド (上写真) ─── */}
          <section id="staff" style={{ marginBottom: 'var(--space-16)' }}>
            <ScrollReveal>
              <p
                className="font-semibold text-center"
                style={{ color: 'var(--green-600)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}
              >
                Team
              </p>
              <h2
                className="font-bold text-center"
                style={{ fontSize: 'var(--text-3xl)', color: 'var(--neutral-900)', marginBottom: 'var(--space-12)' }}
              >
                スタッフ紹介
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ gap: 'var(--space-6)' }}>
              {STAFF.map((member, i) => (
                <ScrollReveal key={member.name} delay={Math.min(i, 4) as 0 | 1 | 2 | 3 | 4}>
                  <div
                    className="rounded-xl overflow-hidden flex flex-col"
                    style={{ boxShadow: 'var(--shadow-md)', backgroundColor: 'var(--neutral-50)' }}
                  >
                    {/* 上部: 写真 */}
                    <div className="relative w-full aspect-square">
                      <Image
                        src={member.image}
                        alt={`${member.name}のプロフィール写真`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                      {/* グリーンオーバーレイ（底部グラデーション） */}
                      <div
                        className="absolute inset-x-0 bottom-0"
                        style={{
                          height: '40%',
                          background: 'linear-gradient(to top, var(--green-900) 0%, transparent 100%)',
                          opacity: 0.7,
                        }}
                        aria-hidden="true"
                      />
                      {/* 役割バッジ */}
                      <span
                        className="absolute bottom-3 left-3 font-medium text-white/90 tracking-wide uppercase"
                        style={{ fontSize: 'var(--text-xs)' }}
                      >
                        {member.role}
                      </span>
                    </div>
                    {/* 下部: テキスト */}
                    <div className="flex flex-col flex-1" style={{ padding: 'var(--space-4)' }}>
                      <p className="font-bold" style={{ color: 'var(--neutral-900)', fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
                        {member.name}
                      </p>
                      <p className="leading-relaxed" style={{ color: 'var(--neutral-600)', fontSize: 'var(--text-sm)' }}>
                        {member.bio}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>

          {/* ─── FABPROについて ─── */}
          <section id="fabpro">
            <ScrollReveal delay={1}>
              <div
                className="rounded-2xl overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, var(--green-700) 0%, var(--green-500) 100%)',
                  padding: 'var(--space-12)',
                }}
              >
                <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] items-center" style={{ gap: 'var(--space-8)' }}>
                  {/* ロゴ */}
                  <div className="mx-auto md:mx-0 relative w-28 h-28 rounded-xl overflow-hidden ring-4 ring-white/20 shrink-0">
                    <Image
                      src="https://fukuokarunning.blob.core.windows.net/images/fab_newlogo_02-300x300.jpg"
                      alt="FABPRO ロゴ"
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  {/* テキスト */}
                  <div>
                    <p className="font-bold text-white" style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>
                      FABPRO（福岡アスリートビックバンプロジェクト）
                    </p>
                    <p className="text-white/80 leading-relaxed" style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)' }}>
                      陸上団体「Withlete」が運営するプロジェクト。福岡で陸上競技・ランニングを楽しむ人たちの輪をつくるきっかけとなるビックバンを起こすべく活動中！
                    </p>
                    <p className="text-white/80 leading-relaxed" style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
                      月一回の練習会の実施や運動会などのイベントの企画・運営を行っています。
                    </p>
                    <div className="flex flex-col sm:flex-row" style={{ gap: 'var(--space-3)' }}>
                      <ButtonLink
                        href="/withlete"
                        variant="secondary"
                        style={{ backgroundColor: 'white', color: 'var(--green-700)', borderColor: 'white' }}
                      >
                        Withleteの活動を見る →
                      </ButtonLink>
                      <ButtonLink href="/contact" variant="accent" size="lg">
                        お問い合わせ →
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </section>
        </main>
      </div>
    </>
  );
}
