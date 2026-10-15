'use client';

import { useRouter, useSearchParams } from '@original/compat/navigation';
import { useState } from 'react';

interface SearchFormProps {
  category: 'race' | 'stadium' | 'training' | 'article';
  tags: {
    region?: string[];
    division?: string[];
    event?: string[];
  };
}

// Effective TypeScript 項目59: Record で全キーの網羅を強制
const CATEGORY_ROUTE_MAP: Record<SearchFormProps['category'], string> = {
  training: '/runspot/park',
  stadium: '/runspot/stadium',
  race: '/race',
  article: '/article',
};

export function SearchForm({ category, tags }: SearchFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get('s') || '');
  const [selectedTags01, setSelectedTags01] = useState<string[]>(
    searchParams.get('check01')?.split(',') || []
  );
  const [selectedTags02, setSelectedTags02] = useState<string[]>(
    searchParams.get('check02')?.split(',') || []
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) {
      params.set('s', keyword);
    }
    if (selectedTags01.length > 0) {
      params.set('check01', selectedTags01.join(','));
    }
    if (selectedTags02.length > 0) {
      params.set('check02', selectedTags02.join(','));
    }
    router.push(`${CATEGORY_ROUTE_MAP[category]}?${params.toString()}`);
  };

  const handleTagChange01 = (tag: string) => {
    setSelectedTags01((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleTagChange02 = (tag: string) => {
    setSelectedTags02((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="search my-6 md:my-8">
      <div className="mb-8">
        <span className="font-bold text-lg text-[var(--neutral-900)]">検索</span>
        <div className="mt-3 flex flex-col md:flex-row gap-3">
          <label className="block flex-1">
            <span className="sr-only">キーワード検索</span>
            <input
              type="search"
              className="search_input w-full bg-white border border-[var(--neutral-300)] text-[var(--neutral-700)] px-4 py-3 rounded-lg text-sm md:text-base min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[var(--green-400)] focus:border-transparent transition-all duration-200"
              placeholder="キーワードを入力"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              name="s"
            />
          </label>
          <input
            type="submit"
            value="キーワード検索"
            className="bg-[var(--green-600)] text-white text-sm md:text-base border-none px-6 py-3 rounded-lg cursor-pointer hover:bg-[var(--green-700)] transition-all duration-200 font-semibold min-h-[44px] w-full md:w-auto shadow-[0_2px_8px_rgba(105,173,137,0.3)] hover:shadow-[0_4px_12px_rgba(105,173,137,0.4)] hover:-translate-y-0.5 active:translate-y-0"
          />
        </div>
      </div>

      <div className="tag_search space-y-4">
        {tags.region && tags.region.length > 0 && (
          <details open className="rounded-lg border border-[var(--neutral-200)] overflow-hidden">
            <summary className="flex items-center gap-3 cursor-pointer select-none px-4 py-3 bg-[var(--neutral-50)] hover:bg-[var(--neutral-100)] transition-colors">
              <b className="text-base md:text-lg text-[var(--neutral-900)]">地域</b>
              {selectedTags01.filter(t => tags.region!.includes(t)).length > 0 && (
                <span className="text-xs bg-[var(--green-100)] text-[var(--green-700)] px-2 py-0.5 rounded-full font-medium">
                  {selectedTags01.filter(t => tags.region!.includes(t)).length}件選択中
                </span>
              )}
              <span className="ml-auto text-[var(--neutral-400)] text-xs">▼</span>
            </summary>
            <div className="p-4">
              <ul className="flex flex-wrap gap-2 md:gap-3 mb-4">
                {tags.region.map((tag) => (
                  <li key={tag} className="flex">
                    <label className="flex items-center cursor-pointer min-h-[44px] px-3 py-1 rounded-lg hover:bg-[var(--neutral-100)] transition-colors">
                      <input
                        type="checkbox"
                        name="check01[]"
                        value={tag}
                        checked={selectedTags01.includes(tag)}
                        onChange={() => handleTagChange01(tag)}
                        className="mr-2 w-5 h-5 md:w-4 md:h-4 accent-[var(--green-600)]"
                      />
                      <span className="text-sm md:text-base text-[var(--neutral-700)]">{tag}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <input
                type="submit"
                value="地域で絞り込む"
                className="bg-[var(--mustard-500)] text-white text-sm md:text-base border-none px-6 py-3 rounded-lg cursor-pointer hover:bg-[var(--mustard-600)] transition-all duration-200 font-semibold min-h-[44px] w-full md:w-auto shadow-[0_2px_8px_rgba(180,146,30,0.3)] hover:shadow-[0_4px_12px_rgba(180,146,30,0.4)] hover:-translate-y-0.5 active:translate-y-0"
              />
            </div>
          </details>
        )}

        {tags.division && tags.division.length > 0 && (
          <details open className="rounded-lg border border-[var(--neutral-200)] overflow-hidden">
            <summary className="flex items-center gap-3 cursor-pointer select-none px-4 py-3 bg-[var(--neutral-50)] hover:bg-[var(--neutral-100)] transition-colors">
              <b className="text-base md:text-lg text-[var(--neutral-900)]">区分</b>
              {selectedTags01.filter(t => tags.division!.includes(t)).length > 0 && (
                <span className="text-xs bg-[var(--green-100)] text-[var(--green-700)] px-2 py-0.5 rounded-full font-medium">
                  {selectedTags01.filter(t => tags.division!.includes(t)).length}件選択中
                </span>
              )}
              <span className="ml-auto text-[var(--neutral-400)] text-xs">▼</span>
            </summary>
            <div className="p-4">
              <ul className="flex flex-wrap gap-2 md:gap-3 mb-4">
                {tags.division.map((tag) => (
                  <li key={tag} className="flex">
                    <label className="flex items-center cursor-pointer min-h-[44px] px-3 py-1 rounded-lg hover:bg-[var(--neutral-100)] transition-colors">
                      <input
                        type="checkbox"
                        name="check01[]"
                        value={tag}
                        checked={selectedTags01.includes(tag)}
                        onChange={() => handleTagChange01(tag)}
                        className="mr-2 w-5 h-5 md:w-4 md:h-4 accent-[var(--green-600)]"
                      />
                      <span className="text-sm md:text-base text-[var(--neutral-700)]">{tag}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <input
                type="submit"
                value="区分で絞り込む"
                className="bg-[var(--mustard-500)] text-white text-sm md:text-base border-none px-6 py-3 rounded-lg cursor-pointer hover:bg-[var(--mustard-600)] transition-all duration-200 font-semibold min-h-[44px] w-full md:w-auto shadow-[0_2px_8px_rgba(180,146,30,0.3)] hover:shadow-[0_4px_12px_rgba(180,146,30,0.4)] hover:-translate-y-0.5 active:translate-y-0"
              />
            </div>
          </details>
        )}

        {tags.event && tags.event.length > 0 && (
          <details open className="rounded-lg border border-[var(--neutral-200)] overflow-hidden">
            <summary className="flex items-center gap-3 cursor-pointer select-none px-4 py-3 bg-[var(--neutral-50)] hover:bg-[var(--neutral-100)] transition-colors">
              <b className="text-base md:text-lg text-[var(--neutral-900)]">種目</b>
              {selectedTags02.filter(t => tags.event!.includes(t)).length > 0 && (
                <span className="text-xs bg-[var(--green-100)] text-[var(--green-700)] px-2 py-0.5 rounded-full font-medium">
                  {selectedTags02.filter(t => tags.event!.includes(t)).length}件選択中
                </span>
              )}
              <span className="ml-auto text-[var(--neutral-400)] text-xs">▼</span>
            </summary>
            <div className="p-4">
              <ul className="flex flex-wrap gap-2 md:gap-3 mb-4">
                {tags.event.map((tag) => (
                  <li key={tag} className="flex">
                    <label className="flex items-center cursor-pointer min-h-[44px] px-3 py-1 rounded-lg hover:bg-[var(--neutral-100)] transition-colors">
                      <input
                        type="checkbox"
                        name="check02[]"
                        value={tag}
                        checked={selectedTags02.includes(tag)}
                        onChange={() => handleTagChange02(tag)}
                        className="mr-2 w-5 h-5 md:w-4 md:h-4 accent-[var(--green-600)]"
                      />
                      <span className="text-sm md:text-base text-[var(--neutral-700)]">{tag}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <input
                type="submit"
                value="種目で絞り込む"
                className="bg-[var(--mustard-500)] text-white text-sm md:text-base border-none px-6 py-3 rounded-lg cursor-pointer hover:bg-[var(--mustard-600)] transition-all duration-200 font-semibold min-h-[44px] w-full md:w-auto shadow-[0_2px_8px_rgba(180,146,30,0.3)] hover:shadow-[0_4px_12px_rgba(180,146,30,0.4)] hover:-translate-y-0.5 active:translate-y-0"
              />
            </div>
          </details>
        )}
      </div>
    </form>
  );
}