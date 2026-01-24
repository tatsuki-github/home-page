'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

type ImageItem = {
  name: string;
  size: number;
  contentType: string;
  blobUrl: string;
  proxiedUrl: string;
};

export default function AdminImagesPage() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [prefix, setPrefix] = useState('');
  const [pageSize, setPageSize] = useState(40);

  // Continuation token paging
  const [currentToken, setCurrentToken] = useState<string | null>(null);
  const [nextToken, setNextToken] = useState<string | null>(null);
  const tokenStack = useRef<string[]>([]); // stack of previous tokens

  const queryString = useMemo(() => {
    const qs = new URLSearchParams();
    if (prefix) qs.set('prefix', prefix);
    qs.set('max', String(pageSize));
    if (currentToken) qs.set('token', currentToken);
    return qs.toString();
  }, [prefix, pageSize, currentToken]);

  const fetchImages = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/images?${queryString}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch images');
      setItems(data.items || []);
      setNextToken(data.nextToken || null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString]);

  const onNext = () => {
    if (!nextToken) return;
    // push currentToken to stack, advance to nextToken
    if (currentToken) tokenStack.current.push(currentToken);
    setCurrentToken(nextToken);
  };

  const onPrev = () => {
    const prev = tokenStack.current.pop() || null;
    setCurrentToken(prev);
  };

  const onSearch = () => {
    // reset tokens when prefix changes
    tokenStack.current = [];
    setCurrentToken(null);
    fetchImages();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">画像一覧</h1>
        <Link href="/admin" className="text-sm text-blue-600 hover:underline">管理トップへ</Link>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={prefix}
          onChange={(e) => setPrefix(e.target.value)}
          placeholder="ファイル名プレフィックス"
          className="px-3 py-2 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
        />
        <select
          value={pageSize}
          onChange={(e) => setPageSize(Number(e.target.value))}
          className="px-3 py-2 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
        >
          {[20, 40, 80, 120, 200].map((n) => (
            <option key={n} value={n}>{n} / ページ</option>
          ))}
        </select>
        <button
          onClick={onSearch}
          className="px-3 py-2 rounded bg-zinc-800 text-white dark:bg-zinc-200 dark:text-black"
        >
          検索
        </button>
      </div>

      {error && (
        <div className="rounded bg-red-100 text-red-800 px-3 py-2 text-sm">{error}</div>
      )}

      {/* Grid */}
      {loading ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">読み込み中...</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map((item) => (
            <div key={item.name} className="group relative rounded border border-zinc-200 dark:border-zinc-800 overflow-hidden">
              <img src={item.proxiedUrl} alt={item.name} className="h-32 w-full object-cover" loading="lazy" />
              <div className="p-2 text-[12px] truncate">{item.name}</div>
            </div>
          ))}
        </div>
      )}

      {/* Pager */}
      <div className="flex items-center justify-between">
        <button
          onClick={onPrev}
          disabled={tokenStack.current.length === 0}
          className="px-3 py-2 rounded border border-zinc-300 text-zinc-700 disabled:opacity-50"
        >
          前へ
        </button>
        <span className="text-xs text-zinc-500">{items.length} 件</span>
        <button
          onClick={onNext}
          disabled={!nextToken}
          className="px-3 py-2 rounded border border-zinc-300 text-zinc-700 disabled:opacity-50"
        >
          次へ
        </button>
      </div>
    </div>
  );
}
