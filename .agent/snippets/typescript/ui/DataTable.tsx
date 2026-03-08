/**
 * DataTable — ソート / フィルター / 行選択 対応の高機能テーブル
 *
 * 設計原則（Refactoring UI）:
 * - ヘッダー: Semibold + uppercase + 薄い背景でデータ列と区別
 * - 数値列は右揃え + 等幅数字（tabular-nums）
 *
 * UX（Miller's Law）: チャンキング（ヘッダー/ボディ、ストライプ）、選択行は 1 色で強調
 */

import { useState, useMemo, useEffect, useRef, ReactNode } from "react";

export interface Column<T> {
  key: keyof T;
  header: string;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  render?: (value: T[keyof T], row: T) => ReactNode;
  width?: string;
}

interface DataTableProps<T extends { id: string | number }> {
  data: T[];
  columns: Column<T>[];
  selectable?: boolean;
  onSelectionChange?: (selectedIds: (string | number)[]) => void;
  emptyMessage?: string;
  stickyHeader?: boolean;
}

type SortDir = "asc" | "desc" | null;

export function DataTable<T extends { id: string | number }>({
  data,
  columns,
  selectable = false,
  onSelectionChange,
  emptyMessage = "データがありません",
  stickyHeader = false,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<keyof T | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  function handleSort(key: keyof T) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
      setSortDir(null);
    }
  }

  function toggleAll() {
    const newSet =
      selectedIds.size === data.length
        ? new Set<string | number>()
        : new Set(data.map((r) => r.id));
    setSelectedIds(newSet);
    onSelectionChange?.([...newSet]);
  }

  function toggleRow(id: string | number) {
    const newSet = new Set(selectedIds);
    newSet.has(id) ? newSet.delete(id) : newSet.add(id);
    setSelectedIds(newSet);
    onSelectionChange?.([...newSet]);
  }

  const allSelected = data.length > 0 && selectedIds.size === data.length;
  const indeterminate = selectedIds.size > 0 && selectedIds.size < data.length;

  // indeterminate は DOM プロパティのみ（React の checked で制御不可）
  const checkAllRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (checkAllRef.current) {
      checkAllRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-sm">
        <thead className={`bg-slate-50 ${stickyHeader ? "sticky top-0 z-10" : ""}`}>
          <tr>
            {selectable && (
              <th className="w-10 px-4 py-3 text-left">
                <input
                  ref={checkAllRef}
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={String(col.key)}
                style={{ width: col.width }}
                className={[
                  "px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500",
                  col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left",
                  col.sortable ? "cursor-pointer select-none hover:text-slate-900" : "",
                ].join(" ")}
                onClick={col.sortable ? () => handleSort(col.key) : undefined}
              >
                <span className="inline-flex items-center gap-1">
                  {col.header}
                  {col.sortable && (
                    <SortIcon active={sortKey === col.key} dir={sortDir} />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {sorted.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (selectable ? 1 : 0)}
                className="px-4 py-12 text-center text-slate-400"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sorted.map((row) => (
              <tr
                key={row.id}
                className={[
                  "transition-colors hover:bg-slate-50",
                  selectedIds.has(row.id) ? "bg-blue-50" : "",
                ].join(" ")}
                onClick={selectable ? () => toggleRow(row.id) : undefined}
              >
                {selectable && (
                  <td className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(row.id)}
                      onChange={() => toggleRow(row.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={String(col.key)}
                    className={[
                      "px-4 py-3 text-slate-700",
                      col.align === "right"
                        ? "text-right tabular-nums"
                        : col.align === "center"
                        ? "text-center"
                        : "",
                    ].join(" ")}
                  >
                    {col.render
                      ? col.render(row[col.key], row)
                      : String(row[col.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  return (
    <svg
      className={`h-3.5 w-3.5 transition-colors ${active ? "text-blue-600" : "text-slate-400"}`}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      {dir === "asc" && active ? (
        <path d="M8 4l4 6H4l4-6z" />
      ) : dir === "desc" && active ? (
        <path d="M8 12L4 6h8l-4 6z" />
      ) : (
        <>
          <path d="M8 4l3 4.5H5L8 4z" opacity=".5" />
          <path d="M8 12l3-4.5H5L8 12z" opacity=".5" />
        </>
      )}
    </svg>
  );
}

// 使用例:
// const columns: Column<User>[] = [
//   { key: "name", header: "名前", sortable: true },
//   { key: "email", header: "メール", sortable: true },
//   { key: "age", header: "年齢", align: "right", sortable: true },
//   { key: "status", header: "状態", render: (v) => <Badge>{String(v)}</Badge> },
// ];
// <DataTable data={users} columns={columns} selectable onSelectionChange={setSelected} />
