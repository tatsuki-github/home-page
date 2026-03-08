/**
 * TreeView — 階層ツリー表示
 *
 * 設計原則（Refactoring UI）:
 * - インデントで階層を視覚的に表現（レベルごとに 16px ずつ）
 * - 展開/折りたたみ矢印アイコンで状態を明示（回転アニメーション）
 * - 選択状態は Primary カラー（blue-50 背景 + blue-700 テキスト）で強調
 * - aria-tree / aria-treeitem でスクリーンリーダー対応
 */

import { ReactNode, useState } from "react";

export interface TreeNode {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
}

interface TreeViewProps {
  nodes: TreeNode[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  defaultExpanded?: string[];
  className?: string;
}

interface TreeNodeItemProps {
  node: TreeNode;
  selectedId?: string;
  onSelect?: (id: string) => void;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  level: number;
}

function TreeNodeItem({
  node,
  selectedId,
  onSelect,
  expanded,
  onToggle,
  level,
}: TreeNodeItemProps) {
  const hasChildren = Boolean(node.children?.length);
  const isExpanded = expanded.has(node.id);
  const isSelected = selectedId === node.id;

  const handleActivate = () => {
    if (node.disabled) return;
    onSelect?.(node.id);
    if (hasChildren) onToggle(node.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "Enter":
      case " ":
        e.preventDefault();
        handleActivate();
        break;
      case "ArrowRight":
        if (hasChildren && !isExpanded) {
          e.preventDefault();
          onToggle(node.id);
        }
        break;
      case "ArrowLeft":
        if (isExpanded) {
          e.preventDefault();
          onToggle(node.id);
        }
        break;
    }
  };

  return (
    <li
      role="treeitem"
      aria-selected={isSelected}
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-disabled={node.disabled}
    >
      <div
        onClick={handleActivate}
        onKeyDown={handleKeyDown}
        tabIndex={node.disabled ? -1 : 0}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        className={[
          "flex items-center gap-1.5 rounded-md py-1.5 pr-3 text-sm cursor-pointer select-none",
          "transition-colors duration-100",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500",
          node.disabled
            ? "text-slate-300 cursor-not-allowed"
            : isSelected
            ? "bg-blue-50 text-blue-700 font-medium"
            : "text-slate-700 hover:bg-slate-50",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* 展開/折りたたみ矢印 */}
        <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center">
          {hasChildren && (
            <svg
              className={[
                "h-3.5 w-3.5 transition-transform duration-200",
                isExpanded ? "rotate-90" : "",
              ].join(" ")}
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
        </span>

        {/* カスタムアイコン */}
        {node.icon && (
          <span
            className={[
              "flex h-4 w-4 flex-shrink-0 items-center justify-center",
              isSelected ? "text-blue-600" : "text-slate-400",
            ].join(" ")}
            aria-hidden="true"
          >
            {node.icon}
          </span>
        )}

        {/* ラベル */}
        <span className="flex-1 truncate">{node.label}</span>
      </div>

      {/* 子ノード（展開時のみ） */}
      {hasChildren && isExpanded && (
        <ul role="group">
          {node.children!.map((child) => (
            <TreeNodeItem
              key={child.id}
              node={child}
              selectedId={selectedId}
              onSelect={onSelect}
              expanded={expanded}
              onToggle={onToggle}
              level={level + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function TreeView({
  nodes,
  selectedId,
  onSelect,
  defaultExpanded = [],
  className = "",
}: TreeViewProps) {
  const [expanded, setExpanded] = useState(new Set(defaultExpanded));

  const onToggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <ul
      role="tree"
      className={["select-none py-1", className].filter(Boolean).join(" ")}
    >
      {nodes.map((node) => (
        <TreeNodeItem
          key={node.id}
          node={node}
          selectedId={selectedId}
          onSelect={onSelect}
          expanded={expanded}
          onToggle={onToggle}
          level={0}
        />
      ))}
    </ul>
  );
}

// ファイルアイコン（便利なヘルパー）
export const FileIcon = () => (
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
      strokeWidth={1.5}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

export const FolderIcon = ({ open = false }: { open?: boolean }) => (
  <svg
    className="h-4 w-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    {open ? (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z"
      />
    ) : (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3 7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
      />
    )}
  </svg>
);

// 使用例:
// const [selected, setSelected] = useState("");
// <TreeView
//   selectedId={selected}
//   onSelect={setSelected}
//   defaultExpanded={["src"]}
//   nodes={[
//     {
//       id: "src",
//       label: "src",
//       icon: <FolderIcon />,
//       children: [
//         {
//           id: "components",
//           label: "components",
//           icon: <FolderIcon />,
//           children: [
//             { id: "button", label: "Button.tsx", icon: <FileIcon /> },
//             { id: "card", label: "Card.tsx", icon: <FileIcon /> },
//           ],
//         },
//         { id: "utils", label: "utils.ts", icon: <FileIcon /> },
//       ],
//     },
//     { id: "package", label: "package.json", icon: <FileIcon /> },
//   ]}
// />
