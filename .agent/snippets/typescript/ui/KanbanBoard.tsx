/**
 * KanbanBoard — カンバンボード（列 + カード）
 *
 * 設計原則（Refactoring UI）:
 * - 列ヘッダーはカード数バッジ付き（情報量を増やしてもノイズにならない）
 * - ドラッグ中のカードは shadow-xl で浮いている感を演出
 * - ドロップゾーンは点線ボーダー + 薄い背景で「ここに置ける」を示す
 * - カードは border（軽量）でシャドウは hover 時のみ（視覚的ノイズ削減）
 */

import { useState, useCallback, ReactNode, DragEvent } from "react";

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  tags?: string[];
  assignee?: { name: string; avatar?: string };
  priority?: "low" | "medium" | "high";
  meta?: ReactNode;
}

export interface KanbanColumn {
  id: string;
  title: string;
  color?: string; // アクセントカラー (Tailwind class)
  cards: KanbanCard[];
  limit?: number; // WIP リミット
}

interface KanbanBoardProps {
  columns: KanbanColumn[];
  onChange?: (columns: KanbanColumn[]) => void;
  onCardClick?: (card: KanbanCard, columnId: string) => void;
  className?: string;
}

const PRIORITY_COLORS = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700",
};

const PRIORITY_LABELS = { low: "低", medium: "中", high: "高" };

export function KanbanBoard({
  columns,
  onChange,
  onCardClick,
  className = "",
}: KanbanBoardProps) {
  const [dragCardId, setDragCardId] = useState<string | null>(null);
  const [dragFromCol, setDragFromCol] = useState<string | null>(null);
  const [overColId, setOverColId] = useState<string | null>(null);

  function findCard(cardId: string) {
    for (const col of columns) {
      const card = col.cards.find((c) => c.id === cardId);
      if (card) return { card, columnId: col.id };
    }
    return null;
  }

  function onDragStart(e: DragEvent, cardId: string, colId: string) {
    setDragCardId(cardId);
    setDragFromCol(colId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", cardId);
  }

  function onDragOver(e: DragEvent, colId: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setOverColId(colId);
  }

  function onDrop(e: DragEvent, targetColId: string) {
    e.preventDefault();
    if (!dragCardId || !dragFromCol) return;
    if (dragFromCol === targetColId) { reset(); return; }

    const found = findCard(dragCardId);
    if (!found) { reset(); return; }

    const newColumns = columns.map((col) => {
      if (col.id === dragFromCol) {
        return { ...col, cards: col.cards.filter((c) => c.id !== dragCardId) };
      }
      if (col.id === targetColId) {
        return { ...col, cards: [...col.cards, found.card] };
      }
      return col;
    });

    onChange?.(newColumns);
    reset();
  }

  function reset() {
    setDragCardId(null);
    setDragFromCol(null);
    setOverColId(null);
  }

  return (
    <div
      className={`flex gap-4 overflow-x-auto pb-4 ${className}`}
      role="region"
      aria-label="カンバンボード"
    >
      {columns.map((col) => (
        <div
          key={col.id}
          className="flex w-72 flex-shrink-0 flex-col rounded-xl bg-slate-100"
          onDragOver={(e) => onDragOver(e, col.id)}
          onDrop={(e) => onDrop(e, col.id)}
          onDragLeave={() => setOverColId(null)}
        >
          {/* 列ヘッダー */}
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              {col.color && (
                <span className={`h-2.5 w-2.5 rounded-full ${col.color}`} aria-hidden="true" />
              )}
              <h3 className="text-sm font-semibold text-slate-700">{col.title}</h3>
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                {col.cards.length}
                {col.limit && `/${col.limit}`}
              </span>
            </div>
          </div>

          {/* カードリスト */}
          <ul
            role="list"
            aria-label={`${col.title} の カード`}
            className={[
              "flex-1 space-y-2 px-3 pb-3 min-h-[60px] rounded-b-xl transition-colors",
              overColId === col.id && dragFromCol !== col.id
                ? "bg-blue-50 ring-2 ring-blue-300 ring-inset"
                : "",
            ].join(" ")}
          >
            {col.cards.map((card) => (
              <li key={card.id}>
                <div
                  draggable
                  onDragStart={(e) => onDragStart(e, card.id, col.id)}
                  onDragEnd={reset}
                  onClick={() => onCardClick?.(card, col.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={card.title}
                  onKeyDown={(e) => e.key === "Enter" && onCardClick?.(card, col.id)}
                  className={[
                    "rounded-lg border border-slate-200 bg-white p-3 cursor-grab active:cursor-grabbing",
                    "shadow-sm hover:shadow-md transition-shadow duration-150",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    dragCardId === card.id ? "opacity-40" : "",
                  ].join(" ")}
                >
                  {/* 優先度 + タグ */}
                  {(card.priority || card.tags?.length) && (
                    <div className="mb-2 flex flex-wrap gap-1">
                      {card.priority && (
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${PRIORITY_COLORS[card.priority]}`}>
                          {PRIORITY_LABELS[card.priority]}
                        </span>
                      )}
                      {card.tags?.map((tag) => (
                        <span key={tag} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* タイトル */}
                  <p className="text-sm font-medium text-slate-800 leading-snug">{card.title}</p>

                  {/* 説明 */}
                  {card.description && (
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {card.description}
                    </p>
                  )}

                  {/* フッター */}
                  {(card.assignee || card.meta) && (
                    <div className="mt-3 flex items-center justify-between">
                      {card.meta}
                      {card.assignee && (
                        <div className="flex items-center gap-1.5 ml-auto">
                          {card.assignee.avatar ? (
                            <img
                              src={card.assignee.avatar}
                              alt={card.assignee.name}
                              className="h-6 w-6 rounded-full object-cover"
                            />
                          ) : (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-[10px] font-semibold text-blue-700">
                              {card.assignee.name[0]}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}

            {/* ドロップゾーン（空の列） */}
            {col.cards.length === 0 && overColId !== col.id && (
              <div
                className="flex h-20 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-xs text-slate-400"
                aria-hidden="true"
              >
                ここにドロップ
              </div>
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}

// 使用例:
// const [columns, setColumns] = useState<KanbanColumn[]>([
//   {
//     id: "todo", title: "未着手", color: "bg-slate-400",
//     cards: [
//       { id: "1", title: "UIデザイン作成", priority: "high", tags: ["デザイン"] },
//       { id: "2", title: "APIエンドポイント実装", priority: "medium" },
//     ],
//   },
//   { id: "wip", title: "進行中", color: "bg-blue-500", cards: [], limit: 3 },
//   { id: "done", title: "完了", color: "bg-green-500", cards: [] },
// ]);
// <KanbanBoard
//   columns={columns}
//   onChange={setColumns}
//   onCardClick={(card) => openDetail(card)}
// />
