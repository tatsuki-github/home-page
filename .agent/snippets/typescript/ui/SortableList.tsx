/**
 * SortableList — ドラッグ&ドロップでリスト並び替え
 *
 * 設計原則（Refactoring UI）:
 * - ドラッグハンドルは 6ドットグリッドアイコン（直感的）
 * - ドラッグ中はアイテムをゴースト表示（元の位置に薄く残す）
 * - ドロップゾーンはラインで挿入位置を示す（スペース確保より自然）
 * - ハンドルにのみ cursor-grab（コンテンツはそのまま操作可能）
 */

import { useState, ReactNode, DragEvent, useRef } from "react";

export interface SortableItem {
  id: string;
  [key: string]: unknown;
}

interface SortableListProps<T extends SortableItem> {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
  keyExtractor?: (item: T) => string;
  className?: string;
  itemClassName?: string;
  disabled?: boolean;
}

export function SortableList<T extends SortableItem>({
  items,
  onChange,
  renderItem,
  className = "",
  itemClassName = "",
  disabled = false,
}: SortableListProps<T>) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [overPosition, setOverPosition] = useState<"before" | "after">("after");
  const listRef = useRef<HTMLUListElement>(null);

  function onDragStart(e: DragEvent<HTMLLIElement>, idx: number) {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(idx));
  }

  function onDragOver(e: DragEvent<HTMLLIElement>, idx: number) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";

    // マウス位置でbefore/afterを決定
    const rect = e.currentTarget.getBoundingClientRect();
    const mid = rect.top + rect.height / 2;
    setOverPosition(e.clientY < mid ? "before" : "after");
    setOverIdx(idx);
  }

  function onDrop(e: DragEvent<HTMLLIElement>, targetIdx: number) {
    e.preventDefault();
    if (dragIdx === null || dragIdx === targetIdx) {
      reset();
      return;
    }

    const newItems = [...items];
    const [dragged] = newItems.splice(dragIdx, 1);
    const insertIdx =
      overPosition === "before"
        ? targetIdx > dragIdx ? targetIdx - 1 : targetIdx
        : targetIdx < dragIdx ? targetIdx + 1 : targetIdx;

    newItems.splice(insertIdx, 0, dragged);
    onChange(newItems);
    reset();
  }

  function reset() {
    setDragIdx(null);
    setOverIdx(null);
  }

  return (
    <ul
      ref={listRef}
      className={`space-y-0 ${className}`}
      role="list"
      aria-label="並び替え可能なリスト"
    >
      {items.map((item, idx) => {
        const isDragging = dragIdx === idx;
        const isOver = overIdx === idx;

        return (
          <li
            key={item.id}
            draggable={!disabled}
            onDragStart={(e) => onDragStart(e, idx)}
            onDragOver={(e) => onDragOver(e, idx)}
            onDrop={(e) => onDrop(e, idx)}
            onDragEnd={reset}
            className={[
              "relative transition-opacity duration-150",
              isDragging ? "opacity-30" : "opacity-100",
            ].join(" ")}
          >
            {/* ドロップインジケーター（before） */}
            {isOver && overPosition === "before" && (
              <div className="absolute top-0 left-4 right-4 h-0.5 bg-blue-500 rounded-full z-10 -translate-y-px" aria-hidden="true">
                <span className="absolute left-0 -top-1.5 h-3 w-3 rounded-full border-2 border-blue-500 bg-white" />
              </div>
            )}

            <div
              className={[
                "flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3",
                "shadow-sm transition-shadow",
                isDragging ? "shadow-none" : "hover:shadow-md",
                itemClassName,
              ].join(" ")}
            >
              {/* ドラッグハンドル */}
              {!disabled && (
                <span
                  className="flex flex-shrink-0 cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 touch-none"
                  aria-hidden="true"
                >
                  <DragHandleIcon />
                </span>
              )}

              {/* コンテンツ */}
              <div className="min-w-0 flex-1">{renderItem(item, idx)}</div>
            </div>

            {/* ドロップインジケーター（after） */}
            {isOver && overPosition === "after" && (
              <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-blue-500 rounded-full z-10 translate-y-px" aria-hidden="true">
                <span className="absolute left-0 -top-1.5 h-3 w-3 rounded-full border-2 border-blue-500 bg-white" />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function DragHandleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <circle cx="5" cy="4" r="1.5" />
      <circle cx="11" cy="4" r="1.5" />
      <circle cx="5" cy="8" r="1.5" />
      <circle cx="11" cy="8" r="1.5" />
      <circle cx="5" cy="12" r="1.5" />
      <circle cx="11" cy="12" r="1.5" />
    </svg>
  );
}

// 使用例:
// interface Task extends SortableItem {
//   title: string;
//   done: boolean;
// }
// const [tasks, setTasks] = useState<Task[]>([
//   { id: "1", title: "デザイン確認", done: false },
//   { id: "2", title: "コードレビュー", done: false },
//   { id: "3", title: "デプロイ", done: false },
// ]);
// <SortableList
//   items={tasks}
//   onChange={setTasks}
//   renderItem={(task) => (
//     <div className="flex items-center gap-2">
//       <Checkbox checked={task.done} onChange={() => toggleTask(task.id)} />
//       <span className="text-sm">{task.title}</span>
//     </div>
//   )}
// />
