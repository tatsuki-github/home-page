'use client';

import React, { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';

type ImageItem = {
  name: string;
  size: number;
  contentType: string;
  lastModified: string | null;
  blobUrl: string;
  proxiedUrl: string;
};

interface ImagePickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (markdownUrl: string) => void;
}

export function ImagePicker({ open, onClose, onSelect }: ImagePickerProps) {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [nextToken, setNextToken] = useState<string | null>(null);
  const [tokenHistory, setTokenHistory] = useState<(string | null)[]>([null]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prefix, setPrefix] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirmName, setConfirmName] = useState<string | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renameName, setRenameName] = useState('');
  const [newNameInput, setNewNameInput] = useState('');

  const fetchImages = async (token?: string | null, resetHistory = false) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (prefix) qs.set('prefix', prefix);
      qs.set('max', '50');
      if (token) qs.set('token', token);
      const res = await fetch(`/api/images?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch images');
      setItems(data.items || []);
      setNextToken(data.nextToken || null);
      if (resetHistory) {
        setTokenHistory([null]);
        setCurrentPage(0);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) fetchImages(null, true);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleDelete = async (name: string) => {
    setDeleting(name);
    try {
      const res = await fetch(`/api/image/${encodeURIComponent(name)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || '削除に失敗しました');
      setItems((prev) => prev.filter((i) => i.name !== name));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setDeleting(null);
    }
  };

  const handleRename = async () => {
    if (!renameName || !newNameInput) return;
    setRenaming(renameName);
    try {
      const res = await fetch(`/api/image/${encodeURIComponent(renameName)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newName: newNameInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || '名前の変更に失敗しました');
      setItems((prev) =>
        prev.map((i) => (i.name === renameName ? { ...i, name: data.newName, proxiedUrl: `/api/image/${encodeURIComponent(data.newName)}` } : i))
      );
      setRenameDialogOpen(false);
      setRenameName('');
      setNewNameInput('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setRenaming(null);
    }
  };

  const goToPage = (pageIndex: number) => {
    const token = tokenHistory[pageIndex];
    setCurrentPage(pageIndex);
    fetchImages(token || undefined);
  };

  const goToNextPage = () => {
    if (!nextToken) return;
    const newHistory = [...tokenHistory.slice(0, currentPage + 1), nextToken];
    setTokenHistory(newHistory);
    setCurrentPage(currentPage + 1);
    fetchImages(nextToken);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6 sm:p-10"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-lg bg-white dark:bg-zinc-900 shadow-xl max-h-[80vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-sm font-semibold">画像を選択</h2>
          <button onClick={onClose} className="text-sm text-zinc-600 dark:text-zinc-400">閉じる</button>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              className="w-full px-3 py-2 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
              placeholder="ファイル名プレフィックスで検索"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
            />
            <button
              className="px-3 py-2 rounded bg-zinc-800 text-white dark:bg-zinc-200 dark:text-black"
              onClick={() => fetchImages(null, true)}
            >
              検索
            </button>
          </div>

          {error && (
            <div className="rounded bg-red-100 text-red-800 px-3 py-2 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">読み込み中...</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {items.map((item) => (
                <div
                  key={item.name}
                  className="group relative rounded border border-zinc-200 dark:border-zinc-800 overflow-hidden"
                  title={item.name}
                >
                  <div className="absolute top-1 right-1 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      className="px-2 py-1 text-[11px] rounded bg-blue-600 text-white hover:bg-blue-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenameName(item.name);
                        setNewNameInput(item.name);
                        setRenameDialogOpen(true);
                      }}
                      disabled={renaming === item.name}
                    >
                      {renaming === item.name ? '変更中…' : '名前変更'}
                    </button>
                    <button
                      className="px-2 py-1 text-[11px] rounded bg-red-600 text-white hover:bg-red-700"
                      onClick={(e) => { e.stopPropagation(); setConfirmName(item.name); }}
                      disabled={deleting === item.name}
                    >
                      {deleting === item.name ? '削除中…' : '削除'}
                    </button>
                  </div>
                  <button
                    className="block w-full"
                    onClick={() => onSelect(`![](${item.proxiedUrl})`)}
                  >
                    <img
                      src={item.proxiedUrl}
                      alt={item.name}
                      className="h-32 w-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-black/50 text-white text-[11px] px-2 py-1 truncate">
                      {item.name}
                    </div>
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-1">
              {tokenHistory.map((_, idx) => (
                <button
                  key={idx}
                  className={`w-8 h-8 flex items-center justify-center text-sm rounded border ${
                    idx === currentPage
                      ? 'bg-zinc-800 text-white border-zinc-800 dark:bg-zinc-200 dark:text-black dark:border-zinc-200'
                      : 'border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                  onClick={() => goToPage(idx)}
                  disabled={loading}
                >
                  {idx + 1}
                </button>
              ))}
              {nextToken && (
                <button
                  className="w-8 h-8 flex items-center justify-center text-sm rounded border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  onClick={goToNextPage}
                  disabled={loading}
                >
                  {tokenHistory.length + 1}
                </button>
              )}
            </div>
            <span className="text-xs text-zinc-500">{items.length} 件表示</span>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={!!confirmName}
        title="画像の削除"
        description={confirmName ? `この画像を削除しますか？\n${confirmName}` : ''}
        confirmLabel="削除"
        cancelLabel="キャンセル"
        onConfirm={() => { if (confirmName) { handleDelete(confirmName); setConfirmName(null); } }}
        onCancel={() => setConfirmName(null)}
      />
      <Modal
        open={renameDialogOpen}
        onClose={() => { setRenameDialogOpen(false); setRenameName(''); setNewNameInput(''); }}
        title="画像名の変更"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">現在の名前</label>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 break-all">{renameName}</p>
          </div>
          <div>
            <label htmlFor="new-name" className="block text-sm font-medium mb-1">新しい名前</label>
            <input
              id="new-name"
              type="text"
              className="w-full px-3 py-2 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
              value={newNameInput}
              onChange={(e) => setNewNameInput(e.target.value)}
              placeholder="新しいファイル名を入力"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              className="px-4 py-2 rounded border border-zinc-300 dark:border-zinc-700"
              onClick={() => { setRenameDialogOpen(false); setRenameName(''); setNewNameInput(''); }}
            >
              キャンセル
            </button>
            <button
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              onClick={handleRename}
              disabled={!newNameInput || newNameInput === renameName || renaming === renameName}
            >
              {renaming === renameName ? '変更中...' : '変更'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
