import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FABPRO.jpについて | FABPRO',
  description: 'FABPRO.jpについて',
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

/* ─── セクション見出し — アクセントボーダー左 + 背景 ─── */
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3
      className="text-base md:text-lg font-bold text-white py-3 px-6 rounded-lg mb-8 border-l-4"
      style={{
        backgroundColor: 'var(--green-500)',
        borderLeftColor: 'var(--green-800)',
      }}
    >
      {children}
    </h3>
  );
}

export default async function AboutFabproPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 md:px-6 lg:px-8 pt-8 md:pt-12">
      <main className="w-full">
        <article
          className="bg-[var(--neutral-50)] rounded-lg overflow-hidden"
          style={{ boxShadow: 'var(--shadow-lg)' }}
        >
          {/* ─── ヘッダー ─── */}
          <div className="p-8 md:p-12 text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--neutral-900)] mb-8">
              FABPRO.jpについて
            </h1>
            <Image
              src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.jpg"
              alt="FABPRO ロゴ"
              width={400}
              height={400}
              className="w-[50%] max-w-[280px] h-auto mx-auto rounded-lg"
              sizes="(max-width: 768px) 50vw, 280px"
            />
          </div>

          {/* ─── コンテンツ ─── */}
          <div className="px-6 md:px-8 lg:px-12 pb-12 md:pb-16 space-y-12 md:space-y-16">
            {/* ─── コンセプト — 引用風の強調表現 ─── */}
            <section>
              <SectionHeading>コンセプト</SectionHeading>
              <blockquote
                className="relative text-center px-6 md:px-8 py-8 rounded-lg"
                style={{ backgroundColor: 'var(--green-50)' }}
              >
                <span
                  className="absolute top-3 left-4 text-5xl md:text-6xl leading-none select-none"
                  style={{ color: 'var(--green-200)' }}
                  aria-hidden="true"
                >
                  &ldquo;
                </span>
                <p className="text-lg md:text-xl font-semibold leading-relaxed text-[var(--neutral-900)] relative">
                  福岡の陸上競技・ランニング情報をまるっと詰め込んだ
                  <br className="hidden md:block" />
                  「かゆいところ」にも手が届くサイト
                </p>
                <span
                  className="absolute bottom-3 right-4 text-5xl md:text-6xl leading-none select-none"
                  style={{ color: 'var(--green-200)' }}
                  aria-hidden="true"
                >
                  &rdquo;
                </span>
              </blockquote>
            </section>

            {/* ─── このサイトを作った理由 ─── */}
            <section>
              <SectionHeading>このサイトを作った理由</SectionHeading>
              <div className="space-y-6 text-base leading-[1.9] text-[var(--neutral-700)]">
                <p>
                  陸上競技協会のサイトやSNSでたくさんの陸上競技・ランニングに関する情報を日々入手することができるようになりました。
                  それは本当に便利で、たくさんの有名アスリートや違う県に住むランナーを身近に感じることができるようになっています。
                  でも、
                </p>
                {/* 強調ブロック — アクセントボーダーカード (Step 8: ボーダー代替) */}
                <div
                  className="rounded-lg px-6 py-6 border-l-4"
                  style={{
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
                <p>
                  という気持ちが強くなり、このサイトを作ることになりました。
                  自分の知っている選手が取り上げられていたり、自分の知っているランニングコースが取り上げられていたり、福岡で陸上競技・ランニングを楽しむすべての方に寄り添った情報を発信する場にしていきます。
                </p>
                <p>
                  まだまだ情報が足りていません。
                  皆さんで一緒にこのサイトを作り上げていくことを目指しています。
                </p>
              </div>
            </section>

            {/* ─── スタッフ紹介 — カードエレベーション + アクセントボーダー ─── */}
            <section>
              <SectionHeading>スタッフ紹介</SectionHeading>
              <div className="space-y-6">
                {STAFF.map((member) => (
                  <div
                    key={member.name}
                    className="group grid grid-cols-1 md:grid-cols-[clamp(100px,25%,160px)_1fr] gap-4 md:gap-6 items-center rounded-lg p-4 md:p-6 border-l-4 transition-shadow duration-200"
                    style={{
                      backgroundColor: 'var(--neutral-50)',
                      borderLeftColor: 'var(--green-400)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    {/* UGC 画像 — ring でにじみ防止 + モバイル円形アバター */}
                    <div className="relative w-28 h-28 md:w-full md:h-auto md:aspect-square mx-auto md:mx-0 rounded-full md:rounded-lg overflow-hidden ring-1 ring-black/5">
                      <Image
                        src={member.image}
                        alt={`${member.name}のプロフィール写真`}
                        fill
                        sizes="(max-width: 768px) 112px, 160px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      {/* Primary: 名前 — 大きく・濃く・太く */}
                      <p className="text-lg font-bold text-[var(--neutral-900)] mb-0.5">
                        {member.name}
                      </p>
                      {/* Tertiary: 役割 — 小さく・薄く */}
                      <p
                        className="text-xs font-medium tracking-wide uppercase mb-3"
                        style={{ color: 'var(--green-600)' }}
                      >
                        {member.role}
                      </p>
                      {/* Secondary: 紹介文 — 標準サイズ・中間色 */}
                      <p className="text-sm leading-relaxed text-[var(--neutral-600)]">
                        {member.bio}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ─── FABPROについて — CTA 付きプロモカード ─── */}
            <section>
              <SectionHeading>FABPROについて</SectionHeading>
              <div
                className="grid grid-cols-1 md:grid-cols-[clamp(120px,30%,180px)_1fr] gap-4 md:gap-8 items-center rounded-lg p-6 md:p-8"
                style={{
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
                <div className="space-y-3">
                  {/* Primary: プロジェクト名 */}
                  <p className="text-lg text-[var(--neutral-900)] leading-relaxed">
                    陸上団体「Withlete」が運営するプロジェクト
                    <br />
                    <strong className="text-xl">FABPRO（福岡アスリートビックバンプロジェクト）</strong>
                  </p>
                  {/* Secondary: 説明文 */}
                  <p className="text-sm leading-relaxed text-[var(--neutral-600)]">
                    福岡で陸上競技・ランニングを楽しむ人たちの輪をつくるきっかけとなるビックバンを起こすべく活動中！
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--neutral-600)]">
                    月一回の練習会の実施や運動会などのイベントの企画・運営を行っています。
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--neutral-600)]">
                    FABPRO.jpはそんな私たちがつくる福岡陸上情報サイトです！
                  </p>
                  {/* CTA — ButtonLink コンポーネント */}
                  <div className="pt-3">
                    <ButtonLink
                      href="https://fabprohp.wixsite.com/withlete-fukuoka"
                      variant="secondary"
                      external
                      style={{ color: 'var(--green-700)', borderColor: 'var(--green-600)' }}
                    >
                      Withleteが取り組む活動 ↗
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </article>
      </main>
    </div>
  );
}
