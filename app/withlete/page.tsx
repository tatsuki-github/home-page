import Image from 'next/image';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Withlete | 福岡ランナーズ基地',
  description: 'Withlete — 九州から、ランニングの新しい文化をつくる。ストーリー、ミッション・ビジョン・バリュー。',
};

// ─── メンバー定義 ───
interface Member {
  readonly name: string;
  readonly role: string;
  readonly image: string;
  readonly description: string;
}

const MEMBERS: readonly Member[] = [
  { name: '田中 飛貴', role: '', image: '', description: '' },
  { name: '津田 哲矢', role: '', image: '', description: '' },
  { name: '一宮 槙志', role: '', image: '', description: '' },
  { name: '', role: '', image: '', description: '' },
  { name: '', role: '', image: '', description: '' },
  { name: '', role: '', image: '', description: '' },
  { name: '', role: '', image: '', description: '' },
  { name: '', role: '', image: '', description: '' },
  { name: '', role: '', image: '', description: '' },
  { name: '', role: '', image: '', description: '' },
];

// ─── 実績定義 ───
interface Achievement {
  readonly title: string;
  readonly description: string;
  readonly year: string;
}

const ACHIEVEMENTS: readonly Achievement[] = [
  {
    title: '福岡ランナーズ基地 運営',
    description: '福岡の陸上競技・ランニング情報サイトの運営',
    year: '2023〜',
  },
];

// ─── ストーリーセクション定義 ───
interface StorySection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

const STORY_SECTIONS: readonly StorySection[] = [
  {
    heading: '原点は、ある違和感から。',
    paragraphs: [
      '2020年、私は大学3年生の陸上部員でした。',
      '縁あって一人の中学生に陸上指導をする機会をいただきました。',
      'そこで気づいたのは、学校によって受けられる指導の質や環境に大きな差があること。',
      '住んでいる場所が違うだけで、得られる経験や可能性にこれほど差が生まれるのは、不公平ではないか。',
      'その違和感を当時抱えながら日々を過ごしていました。',
    ],
  },
  {
    heading: 'コロナ禍と、発信の始まり',
    paragraphs: [
      'やがてコロナ禍となり、自分自身、部活動が思うようにできない日々が続きました。',
      '大学の講義もオンラインになり、外出さえも気が引ける日々の中で、何気なくランニングに関するブログを始めました。',
      '・日々の練習日誌',
      '・中学生の指導で感じたこと',
      '・陸上界への想い',
      'その中で、こんなことを書きました。',
      '「東京には、記録を狙える大会がある。東京には、お祭りのような大会がある。でも九州には、まだ少ない。」',
      '「福岡で、そんな多様な記録会があったらいいのに。」',
      'そう発信しました。',
    ],
  },
  {
    heading: '共感から生まれた小さな練習会',
    paragraphs: [
      'すると、私の想いに共感してくれる同志が現れました。',
      '高校時代はライバル校の選手でほとんど話したことのなかった同級生から、「それ、同じこと考えてた。一緒にやろう」とDMをもらいました。',
      '賛同の声を上げてくれる陸上部の仲間も集まり、Withleteの活動は始まりました。',
      'コロナ禍で部活動ができない中でも、意欲のある中高生たちが練習会に参加してくれました。',
      'その時、強く思ったのです。',
      '「競技場に行けば、仲間ができる。その仲間と一緒に練習ができる。」',
      'そんな"人のつながりが生まれる場所"をつくりたい。競技場が「通う場所」ではなく「もう一つの居場所」になるように。',
      'そこから、バーチャレや主催イベント、練習会へと活動は広がっていきました。',
    ],
  },
  {
    heading: '「本気で楽しむ」という現在地',
    paragraphs: [
      'イベントを開催していく中で、忘れられない出来事がありました。',
      '「人生で初めて出たランニングの大会が、Withleteのイベントでした。」',
      'そう言ってくれた参加者がいたのです。',
      'その言葉が、本当に嬉しかった。',
      '記録を狙う人だけでなく、初めて挑戦する人の背中を押せる場所になっている。',
      'その実感が、今のWithleteの方向性をつくりました。',
      '真剣だからこそ、本気だからこそ、笑える。',
      '「本気で楽しむ」',
      'それは、挑戦のハードルを下げるための表現です。',
      '速い人だけの場所ではなく、挑戦したい人の最初の一歩になれる場所へ。',
    ],
  },
  {
    heading: 'これから',
    paragraphs: [
      '住んでいる場所に関係なく、挑戦できる環境を。',
      '福岡から、「走る」がもっと自由で楽しいものであると発信する。',
      'Withleteは、これからも進化を続けます。',
    ],
  },
];

// ─── MVV 定義 ───
interface MVVItem {
  readonly emoji: string;
  readonly label: string;
  readonly labelJa: string;
  readonly headline: string;
  readonly description: string;
  readonly accentColor: string;
}

const MVV_ITEMS: readonly MVVItem[] = [
  {
    emoji: '🎯',
    label: 'MISSION',
    labelJa: '使命',
    headline: '「走る」を、もっと自由に、もっと面白く。',
    description: '速さだけじゃない。挑戦も、笑いも、つながりも含めて"走る"の可能性を広げ続ける。',
    accentColor: 'var(--mustard-500)',
  },
  {
    emoji: '🔭',
    label: 'VISION',
    labelJa: '目指す姿',
    headline: '「走る」を愛する全ての人が集える場所、そんな安心の拠点を作る存在になる。',
    description: 'Withleteと関わるすべての人が、「ランニングにはこんな楽しみ方があるんだ！」という気持ちになれる。ビギナーも、エリートも。記録の差は、楽しさの差じゃない。',
    accentColor: 'var(--green-500)',
  },
];

// ─── VALUE 定義 ───
interface ValueItem {
  readonly number: string;
  readonly heading: string;
  readonly description: string;
}

const VALUE_ITEMS: readonly ValueItem[] = [
  { number: '01', heading: 'ワクワクをつくる', description: 'タイムより、ワクワクを残す。' },
  { number: '02', heading: '足元から広げる', description: '地域から始め、自然に広がる形をつくる。' },
  { number: '03', heading: '本気で楽しむ', description: '楽しさの中に、本気を込める。' },
  { number: '04', heading: '継続こそ力', description: '小さな活動でも、止まらない。' },
  { number: '05', heading: 'みんなが前向きに', description: '関わる人すべてが、少し前に進めるように。' },
];

export default function WithletePage() {
  return (
    <div className="w-full">
      <main>
        {/* ─── HERO セクション ─── */}
        <section className="relative bg-white overflow-hidden border-b border-[var(--neutral-100)]">
          <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-20 md:py-32 text-center relative">
            <Image
              src="https://fukuokarunning.blob.core.windows.net/images/fab_logo.webp"
              alt="Withlete ロゴ"
              width={200}
              height={200}
              className="mx-auto mb-8 drop-shadow-lg"
              priority
            />
            <h1
              className="text-3xl md:text-5xl font-bold mb-4"
              style={{ color: 'var(--neutral-900)' }}
            >
              Withlete
            </h1>
            <p
              className="text-lg md:text-xl max-w-2xl mx-auto leading-relaxed"
              style={{ color: 'var(--neutral-500)' }}
            >
              本気で楽しむ、を文化にする。
            </p>
          </div>
        </section>

        {/* ─── STORY セクション ─── */}
        <section className="py-16 md:py-24 px-4 md:px-6 lg:px-8">
          <div className="max-w-[680px] mx-auto">
            <ScrollReveal>
              <h2 className="section-heading arial mb-12 md:mb-16 text-center">
                STORY
              </h2>
            </ScrollReveal>

            <div className="space-y-14 md:space-y-20">
              {STORY_SECTIONS.map((section, sectionIdx) => (
                <ScrollReveal key={section.heading} delay={sectionIdx <= 2 ? (sectionIdx as 0 | 1 | 2) : 0}>
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold text-[var(--neutral-900)] mb-6 leading-tight">
                      {section.heading}
                    </h3>
                    <div className="space-y-4">
                      {section.paragraphs.map((paragraph, pIdx) => {
                        // 引用文（「」で始まる短いフレーズ）は視覚的に強調
                        const isQuote = paragraph.startsWith('「') && paragraph.endsWith('」');
                        if (isQuote) {
                          return (
                            <blockquote
                              key={pIdx}
                              className="border-l-4 border-[var(--green-400)] pl-5 py-1 text-base md:text-lg font-medium text-[var(--neutral-800)] italic"
                            >
                              {paragraph}
                            </blockquote>
                          );
                        }
                        return (
                          <p key={pIdx} className="text-base leading-[2] text-[var(--neutral-700)]">
                            {paragraph}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── MISSION / VISION ─── */}
        <section className="py-16 md:py-24 px-4 md:px-6 lg:px-8 bg-[var(--neutral-50)]">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              <h2 className="section-heading arial mb-12 md:mb-16 text-center">
                MISSION / VISION
              </h2>
            </ScrollReveal>
            <div className="grid md:grid-cols-2 gap-6 md:gap-8">
              {MVV_ITEMS.map((item, i) => (
                <ScrollReveal key={item.label} delay={i as 0 | 1}>
                  <div
                    className="bg-white rounded-xl p-6 md:p-8 border-t-[3px] h-full"
                    style={{ borderTopColor: item.accentColor, boxShadow: 'var(--shadow-md)' }}
                  >
                    <div
                      className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-4 text-xl"
                      style={{ backgroundColor: `color-mix(in srgb, ${item.accentColor} 12%, white)` }}
                    >
                      {item.emoji}
                    </div>
                    <p className="text-xs font-bold text-[var(--neutral-400)] uppercase tracking-widest mb-1">
                      {item.label}（{item.labelJa}）
                    </p>
                    <h3 className="text-lg md:text-xl font-bold text-[var(--neutral-900)] mb-3 leading-snug">
                      {item.headline}
                    </h3>
                    <p className="text-sm md:text-base text-[var(--neutral-600)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── VALUE ─── */}
        <section className="py-16 md:py-24 px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <ScrollReveal>
              <h2 className="section-heading arial mb-4 md:mb-6 text-center">
                VALUE
              </h2>
              <p className="text-center text-sm text-[var(--neutral-500)] mb-12 md:mb-16">大切にすること</p>
            </ScrollReveal>
            <div className="space-y-5">
              {VALUE_ITEMS.map((item, i) => (
                <ScrollReveal key={item.number} delay={i <= 4 ? (i as 0 | 1 | 2 | 3 | 4) : 0}>
                  <div className="flex items-start gap-5 bg-white rounded-xl p-5 md:p-6 transition-all duration-200 hover:bg-[var(--green-50)]" style={{ boxShadow: 'var(--shadow-sm)' }}>
                    <span className="text-2xl md:text-3xl font-bold text-[var(--green-300)] font-[var(--font-oswald)] leading-none select-none shrink-0 pt-0.5" style={{ fontFamily: 'var(--font-oswald), Arial, sans-serif' }}>
                      {item.number}
                    </span>
                    <div>
                      <h3 className="text-base md:text-lg font-bold text-[var(--neutral-900)] mb-1">
                        {item.heading}
                      </h3>
                      <p className="text-sm text-[var(--neutral-600)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── MEMBERS ─── */}
        <section className="py-16 md:py-24 px-4 md:px-6 lg:px-8 bg-[var(--neutral-50)]">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              <h2 className="section-heading arial mb-12 md:mb-16 text-center">
                MEMBERS
              </h2>
            </ScrollReveal>
            <div className="grid md:grid-cols-2 gap-8">
              {MEMBERS.map((member, i) => (
                <ScrollReveal key={i} delay={(i % 2) as 0 | 1}>
                  <div
                    className="bg-white rounded-xl p-6 md:p-8 flex flex-col items-center text-center hover:-translate-y-1 transition-all duration-300"
                    style={{ boxShadow: 'var(--shadow-md)' }}
                  >
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden mb-5 ring-4 ring-[var(--green-100)] bg-[var(--neutral-200)] flex items-center justify-center">
                      {member.image ? (
                        <Image
                          src={member.image}
                          alt={member.name}
                          width={128}
                          height={128}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl text-[var(--neutral-400)]" aria-hidden="true">👤</span>
                      )}
                    </div>
                    <h3 className="text-lg md:text-xl font-bold text-[var(--neutral-800)] mb-1">
                      {member.name || '　'}
                    </h3>
                    <p className="text-sm text-[var(--green-600)] font-semibold mb-3">{member.role}</p>
                    <p className="text-sm text-[var(--neutral-600)] leading-relaxed">
                      {member.description}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── ACHIEVEMENTS ─── */}
        <section className="py-16 md:py-24 px-4 md:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              <h2 className="section-heading arial mb-12 md:mb-16 text-center">
                ACHIEVEMENTS
              </h2>
            </ScrollReveal>
            <div className="space-y-6">
              {ACHIEVEMENTS.map((item, i) => (
                <ScrollReveal key={item.title} delay={i <= 4 ? (i as 0 | 1 | 2 | 3 | 4) : 0}>
                  <div
                    className="border-l-4 border-[var(--green-500)] pl-6 py-3 bg-white rounded-r-lg transition-all duration-200 hover:bg-[var(--green-50)]"
                    style={{ boxShadow: 'var(--shadow-sm)' }}
                  >
                    <span className="text-sm text-[var(--green-600)] font-semibold tracking-wide">{item.year}</span>
                    <h3 className="text-lg font-bold text-[var(--neutral-800)] mt-1">{item.title}</h3>
                    <p className="text-sm text-[var(--neutral-600)] mt-1">{item.description}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
