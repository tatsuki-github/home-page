/**
 * StatusDot — オンライン / オフラインステータスインジケーター
 *
 * 設計原則（Refactoring UI §1 視覚的階層 / §4 カラー）:
 * - セマンティックカラーで状態を即座に伝える
 * - pulse アニメーションでリアルタイム感を表現（online のみ）
 * - テキストラベル併記で色だけに頼らない（アクセシビリティ）
 */

type StatusType = "online" | "offline" | "busy" | "away" | "idle";

interface StatusDotProps {
  status: StatusType;
  /** テキストラベルを表示 */
  showLabel?: boolean;
  /** ラベルのカスタムテキスト */
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const statusConfig: Record<
  StatusType,
  { color: string; pulse: boolean; defaultLabel: string }
> = {
  online: { color: "bg-green-500", pulse: true, defaultLabel: "オンライン" },
  offline: { color: "bg-slate-400", pulse: false, defaultLabel: "オフライン" },
  busy: { color: "bg-red-500", pulse: false, defaultLabel: "取り込み中" },
  away: { color: "bg-yellow-500", pulse: false, defaultLabel: "離席中" },
  idle: { color: "bg-slate-300", pulse: false, defaultLabel: "アイドル" },
};

const sizeClasses = {
  sm: { dot: "h-2 w-2", text: "text-xs", gap: "gap-1.5" },
  md: { dot: "h-2.5 w-2.5", text: "text-sm", gap: "gap-2" },
  lg: { dot: "h-3 w-3", text: "text-sm", gap: "gap-2" },
};

export function StatusDot({
  status,
  showLabel = false,
  label,
  size = "md",
  className = "",
}: StatusDotProps) {
  const config = statusConfig[status];
  const s = sizeClasses[size];
  const displayLabel = label ?? config.defaultLabel;

  return (
    <span
      className={[
        "inline-flex items-center",
        s.gap,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="status"
      aria-label={displayLabel}
    >
      <span className="relative inline-flex">
        <span className={["rounded-full", config.color, s.dot].join(" ")} />
        {config.pulse && (
          <span
            className={[
              "absolute inset-0 rounded-full animate-ping opacity-75",
              config.color,
            ].join(" ")}
            aria-hidden="true"
          />
        )}
      </span>
      {showLabel && (
        <span className={["text-slate-600", s.text].join(" ")}>
          {displayLabel}
        </span>
      )}
    </span>
  );
}

// 使用例:
// <StatusDot status="online" showLabel />
// <StatusDot status="busy" />
// <StatusDot status="away" showLabel label="5分前から離席" />
//
// // Avatar と組み合わせ
// <div className="relative inline-block">
//   <Avatar src="/user.jpg" alt="田中" />
//   <span className="absolute bottom-0 right-0">
//     <StatusDot status="online" size="sm" />
//   </span>
// </div>
