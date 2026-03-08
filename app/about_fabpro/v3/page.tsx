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

/* ─── 区切り線 ─── */
function Divider() {
  return (
    <hr
      style={{
        border: 'none',
        borderTop: '1px solid var(--neutral-200)',
        margin: 'var(--space-16) 0',
      }}
    />
  );
}

export default async function AboutFabproV3Page() {
  return (
    <div
      className="container mx-auto max-w-4xl px-4 md:px-6 lg:px-8"
      style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-24)' }}
    >
      <Breadcrumbs items={[
        { label: 'ホーム', href: '/' },
        { label: 'FABPRO.jpについて', href: '/about_fabpro' },
        { label: '案3' },
      ]} />

      <main id="main">
        {/* ─── スプリットヘッダー: テキスト左 / ロゴ右 ─── */}
        <ScrollReveal>
          <header
            className="grid grid-cols-1 md:grid-cols-[1fr_auto] items-center"
            style={{ paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-12)', gap: 'var(--space-8)' }}
          >
            <div>
              <p
                className="font-medium tracking-widest uppercase"
                style={{ color: 'var(--green-600)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-4)' }}
              >
                FABPRO.jp — About
              </p>
              <h1
                className="font-bold leading-tight"
                style={{ fontSize: 'var(--text-4xl)', color: 'var(--neutral-900)', marginBottom: 'var(--space-6)' }}
              >
                福岡の陸上競技・
                <br className="hidden sm:block" />
                ランニング情報を
                <br className="hidden sm:block" />
                まるっと届けます
              </h1>
              <p className="leading-relaxed" style={{ color: 'var(--neutral-600)', fontSize: 'var(--text-base)', maxWidth: '38ch' }}>
                Withlete が運営する福岡専門の陸上競技・ランニング情報サイト。
                地域のランナーに寄り添った情報を、ランナー自身の手で発信しています。
              </p>
            </div>
            {/* ロゴ — 右側に大きく */}
            <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-2xl overflow-hidden ring-1 ring-black/8 mx-auto md:mx-0 shrink-0">
              <Image
                src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.jpg"
                alt="FABPRO ロゴ"
                fill
                sizes="(max-width: 768px) 160px, 192px"
                className="object-cover"
              />
            </div>
          </header>
        </ScrollReveal>

        <Divider />

        {/* ─── コンセプト — 大きなタイポグラフィ ─── */}
        <ScrollReveal>
          <section aria-labelledby="concept-heading">
            <p
              id="concept-heading"
              className="font-medium tracking-widest uppercase"
              style={{ color: 'var(--green-600)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-6)' }}
            >
              Concept
            </p>
            <p
              className="font-bold leading-snug"
              style={{
                fontSize: 'var(--text-4xl)',
                color: 'var(--neutral-900)',
                borderLeft: '4px solid var(--green-400)',
                paddingLeft: 'var(--space-6)',
                marginBottom: 'var(--space-8)',
              }}
            >
              「かゆいところ」にも
              <br />
              手が届くサイト
            </p>
            <p className="leading-[1.9]" style={{ color: 'var(--neutral-700)', fontSize: 'var(--text-base)', maxWidth: '60ch' }}>
              福岡の陸上競技・ランニング情報をまるっと詰め込んだ、
              福岡のランナーのためにしかならないくらい地域に根ざした情報メディアを目指しています。
            </p>
          </section>
        </ScrollReveal>

        <Divider />

        {/* ─── このサイトを作った理由 — 読み物風 + サイドバー引用 ─── */}
        <ScrollReveal delay={1}>
          <section aria-labelledby="why-heading">
            <p
              className="font-medium tracking-widest uppercase"
              style={{ color: 'var(--green-600)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-6)' }}
            >
              Our Story
            </p>
            <h2
              id="why-heading"
              className="font-bold"
              style={{ fontSize: 'var(--text-3xl)', color: 'var(--neutral-900)', marginBottom: 'var(--space-8)' }}
            >
              このサイトを作った理由
            </h2>

            {/* 本文 + サイドバー */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_260px]" style={{ gap: 'var(--space-8)' }}>
              {/* 本文 */}
              <div className="text-[var(--neutral-700)]" style={{ fontSize: 'var(--text-base)' }}>
                <p className="leading-[1.9]" style={{ marginBottom: 'var(--space-6)' }}>
                  陸上競技協会のサイトやSNSでたくさんの陸上競技・ランニングに関する情報を日々入手することができるようになりました。
                  それは本当に便利で、たくさんの有名アスリートや違う県に住むランナーを身近に感じることができるようになっています。
                </p>
                <p className="leading-[1.9]" style={{ marginBottom: 'var(--space-6)' }}>
                  でも、もっともっと身近な情報があったらいいな。
                  何なら、福岡の人のためにしかならないくらい、
                  福岡の陸上競技情報が詰まったサイトがあったらいいな。
                  そういう気持ちが強くなり、このサイトを作ることになりました。
                </p>
                <p className="leading-[1.9]">
                  自分の知っている選手が取り上げられていたり、自分の知っているランニングコースが取り上げられていたり、
                  福岡で陸上競技・ランニングを楽しむすべての方に寄り添った情報を発信する場にしていきます。
                  まだまだ情報が足りていません。
                  皆さんで一緒にこのサイトを作り上げていくことを目指しています。
                </p>
              </div>

              {/* サイドバー — 引用カード */}
              <aside>
                <div
                  className="rounded-xl sticky top-20"
                  style={{
                    padding: 'var(--space-6)',
                    backgroundColor: 'var(--green-50)',
                    borderTop: '3px solid var(--green-400)',
                  }}
                >
                  <p
                    className="font-bold leading-relaxed"
                    style={{ color: 'var(--neutral-900)', fontSize: 'var(--text-base)', marginBottom: 'var(--space-4)' }}
                  >
                    「福岡の人のためにしかならないくらい、福岡の陸上競技情報が詰まったサイト」
                  </p>
                  <p style={{ color: 'var(--neutral-500)', fontSize: 'var(--text-xs)' }}>
                    — FABPROを作った思い
                  </p>
                </div>
              </aside>
            </div>
          </section>
        </ScrollReveal>

        <Divider />

        {/* ─── スタッフ紹介 — 水平リスト形式 (写真小・左、テキスト右) ─── */}
        <section aria-labelledby="staff-heading">
          <ScrollReveal>
            <p
              className="font-medium tracking-widest uppercase"
              style={{ color: 'var(--green-600)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-6)' }}
            >
              Team
            </p>
            <h2
              id="staff-heading"
              className="font-bold"
              style={{ fontSize: 'var(--text-3xl)', color: 'var(--neutral-900)', marginBottom: 'var(--space-8)' }}
            >
              スタッフ紹介
            </h2>
          </ScrollReveal>

          <div role="list">
            {STAFF.map((member, i) => (
              <ScrollReveal key={member.name} delay={Math.min(i, 4) as 0 | 1 | 2 | 3 | 4}>
                <div
                  role="listitem"
                  className="grid grid-cols-[64px_1fr] md:grid-cols-[80px_1fr]"
                  style={{
                    gap: 'var(--space-6)',
                    paddingTop: 'var(--space-6)',
                    paddingBottom: 'var(--space-6)',
                    borderBottom: i < STAFF.length - 1 ? '1px solid var(--neutral-200)' : 'none',
                  }}
                >
                  {/* 小さな円形写真 */}
                  <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden ring-1 ring-black/8 shrink-0 self-start">
                    <Image
                      src={member.image}
                      alt={`${member.name}のプロフィール写真`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  {/* テキスト */}
                  <div>
                    <div className="flex flex-wrap items-baseline" style={{ gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
                      <p className="font-bold" style={{ color: 'var(--neutral-900)', fontSize: 'var(--text-lg)' }}>
                        {member.name}
                      </p>
                      <p
                        className="font-medium tracking-wide"
                        style={{ color: 'var(--green-600)', fontSize: 'var(--text-xs)' }}
                      >
                        {member.role}
                      </p>
                    </div>
                    <p className="leading-relaxed" style={{ color: 'var(--neutral-600)', fontSize: 'var(--text-sm)' }}>
                      {member.bio}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        <Divider />

        {/* ─── FABPROについて — アウトラインカード ─── */}
        <ScrollReveal delay={2}>
          <section aria-labelledby="fabpro-heading">
            <p
              className="font-medium tracking-widest uppercase"
              style={{ color: 'var(--green-600)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-6)' }}
            >
              About FABPRO
            </p>
            <h2
              id="fabpro-heading"
              className="font-bold"
              style={{ fontSize: 'var(--text-3xl)', color: 'var(--neutral-900)', marginBottom: 'var(--space-8)' }}
            >
              FABPROについて
            </h2>

            <div
              className="grid grid-cols-1 md:grid-cols-[auto_1fr] items-start rounded-2xl"
              style={{
                gap: 'var(--space-8)',
                padding: 'var(--space-8)',
                border: '2px solid var(--green-200)',
                backgroundColor: 'var(--neutral-50)',
              }}
            >
              {/* ロゴ */}
              <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-xl overflow-hidden ring-1 ring-black/8 mx-auto md:mx-0 shrink-0">
                <Image
                  src="https://fukuokarunning.blob.core.windows.net/images/fab_newlogo_02-300x300.jpg"
                  alt="FABPRO ロゴ"
                  fill
                  sizes="(max-width: 768px) 96px, 128px"
                  className="object-cover"
                />
              </div>

              {/* テキスト */}
              <div>
                <p
                  className="font-bold"
                  style={{ color: 'var(--neutral-900)', fontSize: 'var(--text-xl)', marginBottom: 'var(--space-1)' }}
                >
                  FABPRO（福岡アスリートビックバンプロジェクト）
                </p>
                <p
                  className="font-medium"
                  style={{ color: 'var(--green-600)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}
                >
                  運営: 陸上団体「Withlete」
                </p>
                <p className="leading-relaxed" style={{ color: 'var(--neutral-600)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)' }}>
                  福岡で陸上競技・ランニングを楽しむ人たちの輪をつくるきっかけとなるビックバンを起こすべく活動中！
                  月一回の練習会の実施や運動会などのイベントの企画・運営を行っています。
                </p>
                <p className="leading-relaxed" style={{ color: 'var(--neutral-600)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
                  FABPRO.jpはそんな私たちがつくる福岡陸上情報サイトです！
                </p>
                <ButtonLink
                  href="/withlete"
                  variant="secondary"
                  style={{ color: 'var(--green-700)', borderColor: 'var(--green-400)' }}
                >
                  Withleteが取り組む活動 →
                </ButtonLink>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <Divider />

        {/* ─── CTA ─── */}
        <ScrollReveal delay={2}>
          <section className="text-center" aria-label="コール・トゥ・アクション">
            <p
              className="font-bold"
              style={{ color: 'var(--neutral-900)', fontSize: 'var(--text-xl)', marginBottom: 'var(--space-3)' }}
            >
              一緒に福岡のランニングシーンを盛り上げませんか？
            </p>
            <p
              className="leading-relaxed"
              style={{ color: 'var(--neutral-500)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-8)' }}
            >
              情報提供・取材依頼・コラボレーションなど、お気軽にどうぞ。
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
      </main>
    </div>
  );
}
