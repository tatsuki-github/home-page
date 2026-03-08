/**
 * Timeline — タイムライン / 履歴表示
 *
 * 設計原則（Refactoring UI）:
 * - Primary（タイトル）→ Secondary（説明）→ Tertiary（日時）の 3 段階
 * - 垂直の線 + ドットで時系列をチャンク化（Miller's Law）
 *
 * UX: セマンティックカラーでステータスを区別、関連要素は近く（gap-4）
 */

import { ReactNode } from "react";

type TimelineColor = "blue" | "green" | "red" | "yellow" | "slate";

interface TimelineItem {
  title: string;
  description?: ReactNode;
  timestamp?: string;
  icon?: ReactNode;
  color?: TimelineColor;
}

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

const dotColorClasses: Record<TimelineColor, string> = {
  blue: "bg-blue-500 ring-blue-100",
  green: "bg-green-500 ring-green-100",
  red: "bg-red-500 ring-red-100",
  yellow: "bg-yellow-500 ring-yellow-100",
  slate: "bg-slate-400 ring-slate-100",
};

const iconColorClasses: Record<TimelineColor, string> = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-green-100 text-green-600",
  red: "bg-red-100 text-red-600",
  yellow: "bg-yellow-100 text-yellow-600",
  slate: "bg-slate-100 text-slate-600",
};

export function Timeline({
  items,
  className = "",
}: TimelineProps) {
  return (
    <div className={["relative", className].filter(Boolean).join(" ")}>
      {items.map((item, index) => {
        const color = item.color ?? "blue";
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="relative flex gap-4 pb-8 last:pb-0">
            {/* 垂直線 */}
            {!isLast && (
              <div
                className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-slate-200"
                aria-hidden="true"
              />
            )}

            {/* ドット / アイコン */}
            <div className="relative flex-shrink-0">
              {item.icon ? (
                <div
                  className={[
                    "flex h-8 w-8 items-center justify-center rounded-full",
                    iconColorClasses[color],
                  ].join(" ")}
                  aria-hidden="true"
                >
                  {item.icon}
                </div>
              ) : (
                <div
                  className={[
                    "mt-1.5 h-3 w-3 rounded-full ring-4",
                    dotColorClasses[color],
                  ].join(" ")}
                  aria-hidden="true"
                  style={{ marginLeft: "2.5px" }}
                />
              )}
            </div>

            {/* コンテンツ */}
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm font-semibold text-slate-900">
                  {item.title}
                </p>
                {item.timestamp && (
                  <time className="flex-shrink-0 text-xs text-slate-400 tabular-nums">
                    {item.timestamp}
                  </time>
                )}
              </div>
              {item.description && (
                <div className="mt-1 text-sm text-slate-500 leading-relaxed">
                  {item.description}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 使用例:
// <Timeline
//   items={[
//     {
//       title: "プロジェクト作成",
//       description: "新しいプロジェクトが作成されました。",
//       timestamp: "2026-03-01 10:00",
//       color: "green",
//     },
//     {
//       title: "メンバー追加",
//       description: "田中さんがチームに参加しました。",
//       timestamp: "2026-03-01 11:30",
//       color: "blue",
//     },
//     {
//       title: "ビルド失敗",
//       description: "CI/CD パイプラインでエラーが発生しました。",
//       timestamp: "2026-03-01 14:00",
//       color: "red",
//     },
//   ]}
// />
