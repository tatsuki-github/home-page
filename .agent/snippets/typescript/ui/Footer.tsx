/**
 * Footer — ページフッター（マルチカラムリンク + コピーライト）
 *
 * 設計原則（Refactoring UI §5 ナビゲーション / §1 視覚的階層）:
 * - カラム見出し（Secondary）→ リンク（Tertiary）の視覚的階層
 * - ダーク背景でページ本体と視覚的に分離
 * - レスポンシブ: モバイルで 1 カラム → デスクトップでマルチカラム
 * - ソーシャルリンク + コピーライト + 法的リンクの 3 層構造
 */

import { ReactNode } from "react";

interface FooterLink {
  label: string;
  href: string;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

interface FooterProps {
  logo?: ReactNode;
  description?: string;
  columns: FooterColumn[];
  socialLinks?: { label: string; href: string; icon: ReactNode }[];
  copyright?: string;
  bottomLinks?: FooterLink[];
  className?: string;
}

export function Footer({
  logo,
  description,
  columns,
  socialLinks,
  copyright,
  bottomLinks,
  className = "",
}: FooterProps) {
  const currentYear = new Date().getFullYear();
  const copyrightText = copyright ?? `© ${currentYear} All rights reserved.`;

  return (
    <footer
      className={[
        "bg-slate-900 text-slate-300",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* メインセクション */}
        <div className="py-12 lg:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* ブランド */}
            <div className="lg:col-span-4">
              {logo && <div className="mb-4">{logo}</div>}
              {description && (
                <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                  {description}
                </p>
              )}
              {/* ソーシャルリンク */}
              {socialLinks && socialLinks.length > 0 && (
                <div className="mt-6 flex items-center gap-4">
                  {socialLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-label={link.label}
                      className="text-slate-400 hover:text-white transition-colors duration-150"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.icon}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* リンクカラム */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-4">
                {columns.map((col) => (
                  <div key={col.title}>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
                      {col.title}
                    </h3>
                    <ul className="mt-4 space-y-3" role="list">
                      {col.links.map((link) => (
                        <li key={link.href}>
                          <a
                            href={link.href}
                            className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ボトムバー */}
        <div className="border-t border-slate-800 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">{copyrightText}</p>
          {bottomLinks && bottomLinks.length > 0 && (
            <nav className="flex items-center gap-4" aria-label="法的情報">
              {bottomLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}

// 使用例:
// <Footer
//   logo={<span className="text-lg font-bold text-white">MyApp</span>}
//   description="チームの生産性を最大化するプロジェクト管理ツール。"
//   columns={[
//     {
//       title: "製品",
//       links: [
//         { label: "機能", href: "/features" },
//         { label: "料金", href: "/pricing" },
//         { label: "変更履歴", href: "/changelog" },
//       ],
//     },
//     {
//       title: "サポート",
//       links: [
//         { label: "ドキュメント", href: "/docs" },
//         { label: "お問い合わせ", href: "/contact" },
//         { label: "ステータス", href: "/status" },
//       ],
//     },
//     {
//       title: "会社",
//       links: [
//         { label: "会社概要", href: "/about" },
//         { label: "ブログ", href: "/blog" },
//         { label: "採用情報", href: "/careers" },
//       ],
//     },
//   ]}
//   bottomLinks={[
//     { label: "プライバシーポリシー", href: "/privacy" },
//     { label: "利用規約", href: "/terms" },
//   ]}
// />
