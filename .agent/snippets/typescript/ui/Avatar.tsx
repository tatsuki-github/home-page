/**
 * Avatar — ユーザーアバター（画像 / イニシャル / グループ）
 *
 * 設計原則（Refactoring UI）:
 * - object-fit: cover で UGC 画像を制御
 * - inset shadow でにじみ防止
 * - サイズは固定値ではなく定義済みスケールから選択
 */

interface AvatarProps {
  src?: string;
  name?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "square";
  className?: string;
}

interface AvatarGroupProps {
  avatars: Array<{ src?: string; name?: string }>;
  max?: number;
  size?: AvatarProps["size"];
}

const sizeClasses = {
  xs: "h-6 w-6 text-xs",
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-lg",
  xl: "h-16 w-16 text-xl",
};

const shapeClasses = {
  circle: "rounded-full",
  square: "rounded-lg",
};

// 名前からイニシャルを生成
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// 名前から決定論的な背景色を生成
function getColorFromName(name: string): string {
  const colors = [
    "bg-blue-500",
    "bg-purple-500",
    "bg-green-500",
    "bg-teal-500",
    "bg-orange-500",
    "bg-pink-500",
    "bg-indigo-500",
    "bg-cyan-500",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function Avatar({
  src,
  name,
  size = "md",
  shape = "circle",
  className = "",
}: AvatarProps) {
  const baseClasses = [
    "inline-flex items-center justify-center flex-shrink-0 font-semibold text-white select-none",
    sizeClasses[size],
    shapeClasses[shape],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (src) {
    return (
      <img
        src={src}
        alt={name ?? "アバター"}
        className={[baseClasses, "object-cover"].join(" ")}
        style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.1)" }}
      />
    );
  }

  if (name) {
    return (
      <span
        className={[baseClasses, getColorFromName(name)].join(" ")}
        aria-label={name}
        title={name}
      >
        {getInitials(name)}
      </span>
    );
  }

  // フォールバック: 匿名アイコン
  return (
    <span
      className={[baseClasses, "bg-slate-300"].join(" ")}
      aria-label="匿名ユーザー"
    >
      <svg
        className="h-3/5 w-3/5 text-slate-500"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
      </svg>
    </span>
  );
}

export function AvatarGroup({ avatars, max = 4, size = "sm" }: AvatarGroupProps) {
  const visible = avatars.slice(0, max);
  const overflow = avatars.length - max;

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((avatar, i) => (
        <Avatar
          key={i}
          src={avatar.src}
          name={avatar.name}
          size={size}
          className="ring-2 ring-white"
        />
      ))}
      {overflow > 0 && (
        <span
          className={[
            "inline-flex items-center justify-center flex-shrink-0",
            "font-semibold text-white bg-slate-400 ring-2 ring-white text-xs",
            sizeClasses[size],
            "rounded-full",
          ].join(" ")}
          aria-label={`他${overflow}名`}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}

// 使用例:
// <Avatar name="田中太郎" size="lg" />
// <Avatar src="/user.jpg" name="田中太郎" />
// <AvatarGroup avatars={[{ name: "田中" }, { name: "鈴木" }, { src: "/u3.jpg" }]} max={3} />
