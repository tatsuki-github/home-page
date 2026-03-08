/**
 * Header — ページヘッダー
 *
 * 設計原則（Refactoring UI §視覚的階層 / §スペーシング）:
 * - Primary（タイトル）+ Secondary（説明）+ Tertiary（メタ）の 3 段階テキスト階層
 * - パンくずリスト → タイトル → 説明 → アクション の上から下への自然な視線誘導
 * - アクション群は右寄せ配置で Primary Action を最右端に
 * - スペーシングスケール（8–16–24–32）で要素間の関連度を表現
 * - モバイルではアクションをスタック表示に切り替え
 *
 * front-design（WCAG AA）:
 * - text-slate-900 on white → コントラスト比 16:1（AAA 適合）
 * - text-slate-500 on white → 4.6:1（AA 適合）
 * - パンくずリンク text-slate-500 hover:text-slate-700 → 十分なコントラスト確保
 *
 * UX（Fitts's Law）: パンくずリンク・戻るボタンは min-h-[44px] でタッチターゲット確保
 * UX（Jakob's Law）: パンくず → タイトル → アクション の業界標準レイアウト
 * UX（prefers-reduced-motion）: transition は motion-safe: で条件付き適用
 * アクセシビリティ:
 *   - skip-to-main-content リンク（Navbar と組み合わせる場合は Navbar 側に配置）
 *   - aria-current="page" でパンくず現在ページをスクリーンリーダーに伝達
 *   - フォーカスリング: focus-visible:ring-2 focus-visible:ring-blue-500 で統一
 */

import { ReactNode } from "react";

// ================================================================
// 型定義
// ================================================================

interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

type HeaderSize = "sm" | "md" | "lg";

interface HeaderProps {
  /** ページタイトル（Primary テキスト） */
  title: ReactNode;
  /** サブタイトル / 説明文（Secondary テキスト） */
  description?: ReactNode;
  /** メタ情報: 日付やステータスなど（Tertiary テキスト） */
  meta?: ReactNode;
  /** パンくずリストの項目（上部に Tertiary 表示） */
  breadcrumbs?: BreadcrumbItem[];
  /** タイトル左のアイコン */
  icon?: ReactNode;
  /** 右側のアクションボタン群 */
  actions?: ReactNode;
  /** 戻るボタンの表示（breadcrumbs の代わりに使う簡易ナビ） */
  onBack?: () => void;
  backLabel?: string;
  /** タイトル下のタブ等の追加コンテンツ */
  tabs?: ReactNode;
  /** サイズ */
  size?: HeaderSize;
  /** 下線ボーダーを表示するか */
  bordered?: boolean;
  className?: string;
}

// ================================================================
// スタイルマップ
// ================================================================

const titleSizeClasses: Record<HeaderSize, string> = {
  sm: "text-lg font-semibold text-slate-900",
  md: "text-2xl font-bold text-slate-900",
  lg: "text-3xl font-bold text-slate-900 tracking-tight",
};

const descriptionSizeClasses: Record<HeaderSize, string> = {
  sm: "text-sm text-slate-500",
  md: "text-sm text-slate-500",
  lg: "text-base text-slate-500",
};

const gapClasses: Record<HeaderSize, string> = {
  sm: "gap-3",
  md: "gap-4",
  lg: "gap-5",
};

// ================================================================
// パンくずリスト（内部サブコンポーネント）
// ================================================================

function HeaderBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="パンくずリスト">
      <ol className="flex items-center flex-wrap gap-1 text-sm list-none m-0 p-0">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1">
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-medium text-slate-700 truncate max-w-[16rem]"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  className={[
                    "inline-flex items-center min-h-[44px] rounded",
                    "text-slate-500 hover:text-slate-700",
                    "motion-safe:transition-colors motion-safe:duration-150",
                    "truncate max-w-[16rem]",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
                  ].join(" ")}
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={item.onClick}
                  className={[
                    "inline-flex items-center min-h-[44px] rounded px-1",
                    "text-slate-500 hover:text-slate-700",
                    "motion-safe:transition-colors motion-safe:duration-150",
                    "truncate max-w-[16rem]",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
                  ].join(" ")}
                >
                  {item.label}
                </button>
              )}
              {!isLast && (
                <svg
                  className="h-4 w-4 flex-shrink-0 text-slate-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// ================================================================
// 戻るボタン（内部サブコンポーネント）
// Fitts's Law: min-h-[44px] でタッチターゲット確保
// ================================================================

function BackButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex items-center gap-1 min-h-[44px] rounded",
        "text-sm text-slate-500 hover:text-slate-700",
        "motion-safe:transition-colors motion-safe:duration-150",
        "-ml-1 px-1",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
      ].join(" ")}
    >
      <svg
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 19l-7-7 7-7"
        />
      </svg>
      {label}
    </button>
  );
}

// ================================================================
// メインコンポーネント
// ================================================================

export function Header({
  title,
  description,
  meta,
  breadcrumbs,
  icon,
  actions,
  onBack,
  backLabel = "戻る",
  tabs,
  size = "md",
  bordered = true,
  className = "",
}: HeaderProps) {
  return (
    <header
      className={[
        "bg-white",
        bordered ? "border-b border-slate-200" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={["flex flex-col", gapClasses[size]].join(" ")}>
        {/* 上部ナビ: パンくず or 戻るボタン */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <HeaderBreadcrumbs items={breadcrumbs} />
        )}
        {!breadcrumbs && onBack && (
          <BackButton onClick={onBack} label={backLabel} />
        )}

        {/* タイトル行: アイコン + タイトル＋説明 + アクション */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3 min-w-0">
            {icon && (
              <span className="flex-shrink-0 mt-0.5" aria-hidden="true">
                {icon}
              </span>
            )}
            <div className="min-w-0 space-y-1">
              <h1 className={titleSizeClasses[size]}>{title}</h1>
              {description && (
                <p className={descriptionSizeClasses[size]}>{description}</p>
              )}
              {meta && (
                <div className="text-xs text-slate-400">{meta}</div>
              )}
            </div>
          </div>

          {actions && (
            <div className="flex flex-shrink-0 items-center gap-2">
              {actions}
            </div>
          )}
        </div>

        {/* タブ等の追加コンテンツ */}
        {tabs && <div className="-mb-px">{tabs}</div>}
      </div>
    </header>
  );
}

// ================================================================
// プリセット: よく使う構成
// ================================================================

/** シンプルなセクションヘッダー（h2 相当、小さめ） */
export function SectionHeader({
  title,
  description,
  actions,
  className = "",
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={[
        "flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="min-w-0">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {description && (
          <p className="text-sm text-slate-500">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

// 使用例:
// <Header
//   breadcrumbs={[
//     { label: "ホーム", href: "/" },
//     { label: "プロジェクト", href: "/projects" },
//     { label: "設定" },
//   ]}
//   title="プロジェクト設定"
//   description="プロジェクトの基本情報と権限を管理します"
//   meta="最終更新: 2024年1月15日"
//   actions={
//     <>
//       <button className="rounded-md border border-slate-300 px-3 py-2 text-sm">キャンセル</button>
//       <button className="rounded-md bg-blue-600 px-3 py-2 text-sm text-white">保存</button>
//     </>
//   }
//   size="lg"
// />
//
// <Header
//   onBack={() => router.back()}
//   title="ユーザー詳細"
//   description="john@example.com"
//   icon={<Avatar src="/avatar.jpg" size="md" />}
//   size="md"
// />
//
// <SectionHeader
//   title="チームメンバー"
//   description="3 人のメンバー"
//   actions={<button className="text-sm text-blue-600">招待</button>}
// />
//
// ※ スキップリンクが必要な場合は Navbar と組み合わせて使用してください。
//   単独でページ最上部に配置する場合は以下を追加:
// <a href="#main-content"
//    className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50
//               focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm
//               focus:font-medium focus:text-white focus:shadow-lg">
//   メインコンテンツへスキップ
// </a>
