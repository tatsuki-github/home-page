'use client';

import { useRouter } from '@original/compat/navigation';
import { useState } from 'react';

interface BlogCategoryFilterProps {
  tags: readonly string[];
  activeTag: string;
  keyword: string;
  baseUrl?: string;
}

export function BlogCategoryFilter({ tags, activeTag, keyword, baseUrl = '/blog' }: BlogCategoryFilterProps) {
  const router = useRouter();
  const [inputValue, setInputValue] = useState(keyword);

  const navigate = (tag: string, s: string) => {
    const params = new URLSearchParams();
    if (tag) params.set('tag', tag);
    if (s) params.set('s', s);
    router.push(`${baseUrl}${params.size > 0 ? '?' + params.toString() : ''}`);
  };

  const handleTagClick = (tag: string) => {
    navigate(tag, inputValue);
  };

  const handleKeywordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(activeTag, inputValue);
  };

  const allLabels = ['すべて', ...tags];

  return (
    <div className="mb-8">
      {/* カテゴリピル */}
      <div
        role="group"
        aria-label="カテゴリ絞り込み"
        className="flex flex-wrap gap-2 mb-6"
      >
        {allLabels.map((label) => {
          const tagValue = label === 'すべて' ? '' : label;
          const isActive = tagValue === activeTag;
          return (
            <button
              key={label}
              type="button"
              onClick={() => handleTagClick(tagValue)}
              aria-pressed={isActive}
              className={
                `px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 min-h-[44px] ` +
                (isActive
                  ? 'bg-[var(--green-600)] text-white border-[var(--green-600)]'
                  : 'bg-white text-[var(--neutral-700)] border-[var(--neutral-300)] hover:border-[var(--green-600)] hover:text-[var(--green-600)]')
              }
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* キーワード検索 */}
      <form onSubmit={handleKeywordSubmit} className="flex flex-col md:flex-row gap-3">
        <label className="flex-1">
          <span className="sr-only">キーワード検索</span>
          <input
            type="search"
            name="s"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="キーワードを入力"
            className="w-full bg-white border border-[var(--neutral-300)] text-[var(--neutral-700)] px-4 py-3 rounded-lg text-sm md:text-base min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[var(--green-400)] focus:border-transparent transition-all duration-200"
          />
        </label>
        <button
          type="submit"
          className="bg-[var(--green-600)] text-white text-sm md:text-base border-none px-6 py-3 rounded-lg cursor-pointer hover:bg-[var(--green-700)] transition-all duration-200 font-semibold min-h-[44px] w-full md:w-auto shadow-[0_2px_8px_rgba(105,173,137,0.3)] hover:shadow-[0_4px_12px_rgba(105,173,137,0.4)] hover:-translate-y-0.5 active:translate-y-0"
        >
          キーワード検索
        </button>
      </form>
    </div>
  );
}
