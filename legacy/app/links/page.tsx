import Link from 'next/link';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { CollapsibleSection } from '@/components/ui/CollapsibleSection';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'リンク集 | 福岡ランナーズ基地',
  description: '福岡の陸上競技・ランニングに関連するリンク集',
};

// ─── 型定義 ───
// Effective TypeScript 項目35: string より精度の高い型
interface ExternalLink {
  readonly name: string;
  readonly url: string;
  readonly description: string;
}

interface LinkSubSection {
  readonly subtitle: string;
  readonly links: readonly ExternalLink[];
}

interface LinkSection {
  readonly title: string;
  readonly subsections: readonly LinkSubSection[];
}

// ─── データ定義 ───
const LINK_SECTIONS: readonly LinkSection[] = [
  {
    title: '陸協関連',
    subsections: [
      {
        subtitle: '全国',
        links: [
          { name: '日本陸上競技連盟公式サイト', url: 'https://www.jaaf.or.jp', description: '日本選手権、日本グランプリなど全国規模の大会情報をはじめ、国内の競技会の情報、代表選手の情報など' },
          { name: '日本実業団陸上競技連合', url: 'http://www.jita-trackfield.jp', description: 'ニューイヤー駅伝、全日本実業団など実業団の全国規模の大会情報など' },
          { name: '日本学生陸上競技連合', url: 'https://www.iuau.jp', description: '日本インカレ、全日本大学駅伝など学生の全国規模の大会情報など' },
          { name: '全国高等学校体育連盟', url: 'https://www.zen-koutairen.com', description: 'インターハイ、全国高校駅伝など高校生の全国規模の大会情報など' },
          { name: '日本中学校体育連盟', url: 'https://nippon-chutairen.or.jp', description: '全中、全中駅伝など中学生の全国規模の大会情報など' },
          { name: 'JMA日本マスターズ陸上', url: 'http://japan-masters.or.jp', description: 'マスターズの全国大会の情報など' },
        ],
      },
      {
        subtitle: '九州',
        links: [
          { name: '九州実業団陸上競技連盟', url: 'https://www.jaaf.or.jp', description: '九州実業団陸上など九州規模の大会情報をはじめ、実業団登録の情報など' },
          { name: '九州学生陸上競技連盟', url: 'http://www.kyu-athi.sakura.ne.jp', description: '九州インカレ、島原駅伝など学生の九州規模の大会情報など、学連記録会の情報もこちら' },
          { name: '九州高等学校体育連盟', url: 'https://kyushu-koutairen.jp', description: 'インターハイ予選、九州高校駅伝など高校生の九州規模の大会情報など' },
          { name: '九州中学校体育連盟', url: 'https://kyushu.chutairen.com/index.html', description: '中総体九州大会、九州中学駅伝など中学生の九州規模の大会情報など' },
          { name: '九州マスターズ陸上競技連盟', url: 'https://www.facebook.com/kyushumasters/about', description: 'マスターズの九州大会の情報など(Facebook)' },
        ],
      },
      {
        subtitle: '福岡県内',
        links: [
          { name: '福岡陸上競技協会', url: 'https://www.fukuriku.com', description: '県内の大会情報全般、一部の高校生の大会情報などもこちら、陸協登録はこちら' },
          { name: '北九州市陸上競技協会', url: 'http://frk.jpn.org/krk/', description: '北九州、京築地区の大会情報など、鞘ヶ谷記録会の情報もこちら' },
          { name: '久留米市陸上競技協会', url: 'https://kurumeriku2020.web.fc2.com', description: '久留米地区の大会情報など' },
          { name: '小郡市陸上競技協会', url: 'https://ogorirk.com', description: '小郡で行われる大会情報など、小郡ハーフマラソンのリンクあり' },
          { name: '大牟田市陸上競技協会', url: 'http://rikujyou2019.sakura.ne.jp', description: '大牟田市で行われる大会情報など、西日本中学駅伝、全九州都市対抗陸上の情報はこちら' },
          { name: '福岡県高体連南部ブロック 陸上競技記録室', url: 'http://nanbutf.g2.xrea.com', description: '県南部ブロックの高校生の大会情報、過去の記録なども豊富に掲載' },
          { name: '福岡陸協速報サイト', url: 'https://www.fukuriku.com/sokuho/', description: '主に博多の森での大会の速報サイト' },
          { name: 'FAAA速報室', url: 'http://nanbutf.g2.xrea.com/frk/index.html', description: '県選手権などの速報サイト、過去の記録もリンクあり' },
          { name: '福岡陸協速報室', url: 'http://frk.jpn.org/mobile/', description: '北九州地区で行われる大会の速報サイト' },
          { name: '南部速報室', url: 'http://nanbutf.g2.xrea.com/sokuhou/', description: '久留米で行われる大会の速報サイト、隣県のインターハイ予選のリンクなども掲載' },
          { name: '大牟田市陸協速報サイト', url: 'http://omuta.meet7.org', description: '大牟田で行われる大会の速報サイト' },
          { name: '福岡県記録', url: 'https://www.fukuriku.com/kiroku/saikou/saikou.html', description: '県記録の一覧' },
          { name: '福岡県高校記録', url: 'https://www.fukuriku.com/kiroku/saikou_hs/saikou_hs.html', description: '県高校記録の一覧' },
          { name: '福岡県中学記録', url: 'https://www.fukuriku.com/kiroku/saikou_jr/saikou_jr.html', description: '県中学記録の一覧' },
        ],
      },
      {
        subtitle: '福岡県外',
        links: [
          { name: '佐賀陸上競技協会', url: 'http://www.sagarikujyo.jp', description: '佐賀県内の大会情報全般、佐賀長距離記録会などの情報はこちら' },
          { name: '伊万里市陸上競技協会', url: 'http://cyuriku.iinaa.net', description: '伊万里市で行われる大会情報、国見台記録会、ナイターの情報はこちら' },
          { name: '長崎陸上競技協会', url: 'https://jaaf-nagasaki.net', description: '長崎県内の大会情報全般、諫早ナイターなどの情報はこちら' },
          { name: '佐世保市陸上競技協会', url: 'http://jaaf-nagasaki.net/sasebo/', description: '佐世保市で行われる大会情報' },
          { name: '大分陸上競技協会', url: 'https://oita-rik.com', description: '大分県内の大会情報全般、チャレンジゲームズなどの情報はこちら' },
          { name: '大分市陸上競技協会', url: 'http://www.oita-city-riku.net', description: '大分市で行われる大会情報全般' },
          { name: '日田市陸上競技協会', url: 'http://www3.kiwi-us.com/~masaaki/', description: '日田市で行われる大会情報全般、日田記録会の情報はこちら' },
          { name: '熊本陸上競技協会', url: 'http://kumariku.com', description: '熊本県内の大会情報全般、金栗記念などの情報はこちら' },
          { name: '熊本市陸上競技協会', url: 'http://www.kcrk.jp', description: '熊本市(水前寺など)で行われる大会情報全般' },
          { name: '宮崎陸上競技協会', url: 'https://www.miyariku.org', description: '宮崎県内の大会情報全般' },
          { name: '鹿児島陸上競技協会', url: 'https://kariku.jp', description: '鹿児島県内の大会情報全般' },
          { name: '沖縄陸上競技協会', url: 'https://jaaf-okinawa.com', description: '沖縄県内の大会情報全般' },
        ],
      },
    ],
  },
  {
    title: 'マラソン・ロードレース関連',
    subsections: [
      {
        subtitle: 'ポータルサイト・運営会社',
        links: [
          { name: 'ランネット', url: 'https://runnet.jp', description: '日本最大級！走る仲間のランニングポータル。多くのマラソン、関連イベントのエントリーが可能' },
          { name: 'スポーツエントリー', url: 'https://www.sportsentry.ne.jp', description: '多くのマラソン、関連イベントのエントリーが可能。NAHAマラソン、志賀島金印マラソンなどのエントリーはこちら' },
          { name: 'ユニバーサルフィールド', url: 'https://universal-field.com/events/', description: '九州南部を中心にトレイル、ロードレースなどを運営。五ケ山・脊振クロストレイル、白龍走などの情報はこちら' },
          { name: 'Local Gain', url: 'https://local-gain.com', description: '熊本を拠点にロードレースなどを運営。奥球磨ハーフマラソン、奥球磨駅伝などの情報はこちら' },
        ],
      },
      {
        subtitle: '大会ページ',
        links: [
          { name: '福岡国際マラソン', url: 'https://www.fukuoka-international-marathon.jp', description: '' },
          { name: 'クロカン日本選手権(海の中道クロカン)', url: 'https://www.fukuoka-xc.jp', description: '' },
          { name: '福岡マラソン', url: 'https://www.f-marathon.jp', description: '' },
          { name: '北九州マラソン', url: 'https://kitakyushu-marathon.jp', description: '' },
          { name: 'ゆくはしシーサイドハーフマラソン', url: 'https://www.yukuhashi-marathon.jp', description: '' },
          { name: '筑後川マラソン', url: 'http://npoaiai.jp', description: '' },
          { name: 'PayPayドームリレーマラソン', url: 'https://relay-fukuoka.jp', description: '' },
        ],
      },
    ],
  },
  {
    title: 'メディア',
    subsections: [
      {
        subtitle: '',
        links: [
          { name: '月陸online', url: 'https://www.rikujyokyogi.co.jp', description: '「月刊陸上競技」の発行会社が運営する陸上競技のwebメディア' },
          { name: '陸マガweb', url: 'https://www.bbm-japan.com/category/trackandfield', description: '「陸上競技マガジン」を発行する(株)ベースボールマガジン社のwebメディア' },
          { name: '4years.', url: 'https://4years.asahi.com', description: '学生スポーツに特化したデジタルメディア' },
          { name: '陸上：日刊スポーツ', url: 'https://www.nikkansports.com/sports/athletics/', description: '日刊スポーツの陸上競技関連' },
          { name: '陸上 - スポニチ Sponichi Annex', url: 'https://www.sponichi.co.jp/sports/tokusyu/athletics/', description: 'スポニチの陸上競技関連' },
          { name: '箱根駅伝 - スポニチ Sponichi Annex', url: 'https://www.sponichi.co.jp/sports/tokusyu/hakone/', description: 'スポニチの箱根駅伝特集' },
        ],
      },
    ],
  },
];

// ─── アイコン ───
const SECTION_ICONS: Record<string, string> = {
  '陸協関連': '🏟️',
  'マラソン・ロードレース関連': '🏃',
  'メディア': '📰',
};

// ─── 外部リンクアイコン SVG ───
function ExternalLinkIcon() {
  return (
    <svg
      className="w-4 h-4 text-[var(--neutral-400)] group-hover:text-[var(--green-600)] transition-colors flex-shrink-0 ml-3"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
      />
    </svg>
  );
}

export default function LinksPage() {
  return (
    <div className="container mx-auto max-w-[900px] px-4 md:px-6 lg:px-8 pt-8 md:pt-12 pb-16 md:pb-24">
      <main id="main" className="w-full">
        <Breadcrumbs items={[
          { label: 'ホーム', href: '/' },
          { label: 'リンク集' },
        ]} />
        <ScrollReveal>
          <h1 className="section-heading arial mb-4 md:mb-6">リンク集</h1>
          <p className="text-base md:text-lg text-[var(--neutral-500)] mb-8 md:mb-12 text-center max-w-lg mx-auto">
            福岡の陸上競技・ランニングに関連する便利なリンクをまとめました
          </p>
        </ScrollReveal>

        {/* 目次 — カードとして浮かせる */}
        <ScrollReveal delay={1}>
          <nav className="mb-10 md:mb-14 rounded-xl bg-white p-5 md:p-6" style={{ boxShadow: 'var(--shadow-md)' }}>
            <h2 className="text-sm font-bold text-[var(--neutral-500)] uppercase tracking-wider mb-3 text-left">目次</h2>
            <ul className="space-y-1.5">
              {LINK_SECTIONS.map((section) => (
                <li key={section.title}>
                  <a
                    href={`#${section.title}`}
                    className="text-sm text-[var(--green-700)] hover:text-[var(--green-500)] hover:underline transition-colors inline-flex items-center gap-1.5"
                  >
                    <span role="img" aria-hidden="true">{SECTION_ICONS[section.title] ?? '📎'}</span> {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </ScrollReveal>

        {/* セクション */}
        <div className="space-y-12 md:space-y-16">
          {LINK_SECTIONS.map((section, sectionIdx) => (
            <ScrollReveal key={section.title} delay={sectionIdx <= 2 ? (sectionIdx as 0 | 1 | 2) : 0}>
              <section id={section.title}>
                {/* セクションタイトル — 左端アクセントバーつき */}
                <h2 className="text-xl md:text-2xl font-bold text-white bg-[var(--green-600)] rounded-lg px-5 py-3 mb-6 flex items-center gap-2">
                  <span role="img" aria-hidden="true">{SECTION_ICONS[section.title] ?? '📎'}</span>
                  {section.title}
                </h2>

                <div className="space-y-6">
                  {section.subsections.map((sub, subIdx) => {
                    const linkGrid = (
                      <div className="grid gap-2.5">
                        {sub.links.map((link) => (
                          <Link
                            key={link.url + link.name}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-card-shadow block rounded-lg bg-white px-4 py-3 md:px-5 md:py-4 hover:border-[var(--green-300)] hover:bg-[var(--green-50)] transition-all duration-200 group"
                          >
                            <div className="flex items-start justify-between">
                              <div className="min-w-0">
                                <h4 className="text-sm md:text-base font-semibold text-[var(--neutral-800)] group-hover:text-[var(--green-700)] transition-colors">
                                  {link.name}
                                </h4>
                                {link.description && (
                                  <p className="text-xs md:text-sm text-[var(--neutral-500)] mt-0.5 leading-relaxed">
                                    {link.description}
                                  </p>
                                )}
                              </div>
                              <ExternalLinkIcon />
                            </div>
                          </Link>
                        ))}
                      </div>
                    );

                    // Miller's Law: 5件以上のリンクがあるサブセクションは折りたたみで段階的開示
                    if (sub.subtitle && sub.links.length >= 5) {
                      return (
                        <CollapsibleSection
                          key={sub.subtitle}
                          title={sub.subtitle}
                          count={sub.links.length}
                          defaultOpen={subIdx === 0}
                        >
                          {linkGrid}
                        </CollapsibleSection>
                      );
                    }

                    return (
                      <div key={sub.subtitle || 'default'}>
                        {sub.subtitle && (
                          <h3 className="text-base md:text-lg font-bold text-[var(--neutral-700)] mb-3 pl-1 border-l-4 border-[var(--green-400)] ml-0 px-3">
                            {sub.subtitle}
                          </h3>
                        )}
                        {linkGrid}
                      </div>
                    );
                  })}
                </div>
              </section>
            </ScrollReveal>
          ))}
        </div>
      </main>
    </div>
  );
}
