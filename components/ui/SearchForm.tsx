'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

interface SearchFormProps {
  category: 'race' | 'stadium' | 'training' | 'article';
  tags: {
    region?: string[];
    division?: string[];
    event?: string[];
  };
}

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
    router.push(`/${category === 'training' ? 'trainingpage' : category}?${params.toString()}`);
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
    <form onSubmit={handleSubmit} className="search my-4 md:my-6">
      <div className="mb-6">
        <span className="font-bold text-base md:text-lg">検索</span>
        <div className="mt-3 flex flex-col md:flex-row gap-3">
          <label className="block flex-1">
            <input
              type="search"
              className="search_input w-full bg-[var(--color-white)] border border-[var(--color-darkgray)] border-[1.6px] text-[var(--color-darkgray)] px-4 py-3 md:py-2 rounded-[20px] text-sm md:text-base min-h-[44px]"
              placeholder="キーワードを入力"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              name="s"
            />
          </label>
          <input
            type="submit"
            value="キーワード検索"
            className="bg-[var(--color-mustard)] text-[var(--color-white)] text-sm md:text-base border-none px-6 py-3 md:py-2 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.15)] cursor-pointer hover:opacity-90 transition-opacity font-semibold min-h-[44px] w-full md:w-auto"
          />
        </div>
      </div>

      <div className="tag_search space-y-6 md:space-y-8">
        {tags.region && tags.region.length > 0 && (
          <div>
            <b className="text-base md:text-lg block mb-3">地域</b>
            <ul className="flex flex-wrap gap-2 md:gap-3 mb-4">
              {tags.region.map((tag, index) => (
                <li key={tag} className="flex">
                  <label className="flex items-center cursor-pointer min-h-[44px] px-2">
                    <input
                      type="checkbox"
                      name="check01[]"
                      value={tag}
                      checked={selectedTags01.includes(tag)}
                      onChange={() => handleTagChange01(tag)}
                      className="mr-2 w-5 h-5 md:w-4 md:h-4"
                    />
                    <span className="text-sm md:text-base">{tag}</span>
                  </label>
                </li>
              ))}
            </ul>
            <input
              type="submit"
              value="地域で絞り込む"
              className="bg-[var(--color-mustard)] text-[var(--color-white)] text-sm md:text-base border-none px-6 py-3 md:py-2 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.15)] cursor-pointer hover:opacity-90 transition-opacity font-semibold min-h-[44px] w-full md:w-auto"
            />
          </div>
        )}

        {tags.division && tags.division.length > 0 && (
          <div>
            <b className="text-base md:text-lg block mb-3">区分</b>
            <ul className="flex flex-wrap gap-2 md:gap-3 mb-4">
              {tags.division.map((tag) => (
                <li key={tag} className="flex">
                  <label className="flex items-center cursor-pointer min-h-[44px] px-2">
                    <input
                      type="checkbox"
                      name="check01[]"
                      value={tag}
                      checked={selectedTags01.includes(tag)}
                      onChange={() => handleTagChange01(tag)}
                      className="mr-2 w-5 h-5 md:w-4 md:h-4"
                    />
                    <span className="text-sm md:text-base">{tag}</span>
                  </label>
                </li>
              ))}
            </ul>
            <input
              type="submit"
              value="年齢で絞り込む"
              className="bg-[var(--color-mustard)] text-[var(--color-white)] text-sm md:text-base border-none px-6 py-3 md:py-2 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.15)] cursor-pointer hover:opacity-90 transition-opacity font-semibold min-h-[44px] w-full md:w-auto"
            />
          </div>
        )}

        {tags.event && tags.event.length > 0 && (
          <div>
            <b className="text-base md:text-lg block mb-3">種目</b>
            <ul className="flex flex-wrap gap-2 md:gap-3 mb-4">
              {tags.event.map((tag) => (
                <li key={tag} className="flex">
                  <label className="flex items-center cursor-pointer min-h-[44px] px-2">
                    <input
                      type="checkbox"
                      name="check02[]"
                      value={tag}
                      checked={selectedTags02.includes(tag)}
                      onChange={() => handleTagChange02(tag)}
                      className="mr-2 w-5 h-5 md:w-4 md:h-4"
                    />
                    <span className="text-sm md:text-base">{tag}</span>
                  </label>
                </li>
              ))}
            </ul>
            <input
              type="submit"
              value="種目で絞り込む"
              className="bg-[var(--color-mustard)] text-[var(--color-white)] text-sm md:text-base border-none px-6 py-3 md:py-2 rounded-[20px] shadow-[0_4px_12px_rgba(0,0,0,0.15)] cursor-pointer hover:opacity-90 transition-opacity font-semibold min-h-[44px] w-full md:w-auto"
            />
          </div>
        )}
      </div>
    </form>
  );
}