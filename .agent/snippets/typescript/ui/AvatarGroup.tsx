/**
 * AvatarGroup — 重ね合わせアバターグループ
 *
 * 設計原則（Refactoring UI §1 視覚的階層）:
 * - z-index で重なりを制御し奥行きを表現
 * - 最大表示数を超えた場合「+N」を表示
 * - リングボーダーで各アバターを分離
 * - サイズバリエーションでコンテキストに適合
 */

interface AvatarItem {
  src?: string;
  alt: string;
  fallback?: string;
}

interface AvatarGroupProps {
  avatars: AvatarItem[];
  /** 最大表示数（超えた分は +N 表示） */
  max?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: { avatar: "h-7 w-7 text-xs", ring: "ring-2", overlap: "-ml-2" },
  md: { avatar: "h-9 w-9 text-sm", ring: "ring-2", overlap: "-ml-3" },
  lg: { avatar: "h-12 w-12 text-base", ring: "ring-[3px]", overlap: "-ml-4" },
};

function getInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return initials || "?";
}

const bgColors = [
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-amber-500",
  "bg-teal-500",
  "bg-red-500",
  "bg-indigo-500",
];

export function AvatarGroup({
  avatars,
  max = 5,
  size = "md",
  className = "",
}: AvatarGroupProps) {
  const s = sizeClasses[size];
  const visible = avatars.slice(0, max);
  const overflow = avatars.length - max;

  return (
    <div
      className={["flex items-center", className].filter(Boolean).join(" ")}
      role="group"
      aria-label={`${avatars.length}人のメンバー`}
    >
      {visible.map((avatar, i) => (
        <div
          key={i}
          className={[
            "relative inline-flex items-center justify-center rounded-full ring-white flex-shrink-0",
            s.avatar,
            s.ring,
            i > 0 ? s.overlap : "",
          ].join(" ")}
          style={{ zIndex: visible.length - i }}
          title={avatar.alt}
        >
          {avatar.src ? (
            <img
              src={avatar.src}
              alt={avatar.alt}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span
              className={[
                "flex h-full w-full items-center justify-center rounded-full text-white font-medium",
                bgColors[i % bgColors.length],
              ].join(" ")}
              aria-hidden="true"
            >
              {avatar.fallback ?? getInitials(avatar.alt)}
            </span>
          )}
        </div>
      ))}

      {overflow > 0 && (
        <div
          className={[
            "relative inline-flex items-center justify-center rounded-full bg-slate-200 text-slate-600 font-medium ring-white flex-shrink-0",
            s.avatar,
            s.ring,
            s.overlap,
          ].join(" ")}
          style={{ zIndex: 0 }}
          aria-label={`他 ${overflow} 人`}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}

// 使用例:
// <AvatarGroup
//   max={4}
//   avatars={[
//     { src: "/avatar1.jpg", alt: "田中太郎" },
//     { src: "/avatar2.jpg", alt: "佐藤花子" },
//     { alt: "鈴木一郎" },
//     { alt: "高橋恵美" },
//     { alt: "渡辺健" },
//     { alt: "伊藤真由" },
//   ]}
// />
