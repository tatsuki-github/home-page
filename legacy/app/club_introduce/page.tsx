import { CategoryArticleGrid } from '@/components/ui/CategoryArticleGrid';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'クラブ紹介 | 福岡ランナーズ基地',
  description: '福岡で活動するランニングクラブを紹介。福岡ランナーズ基地クラブ紹介の記事一覧。',
};

interface ClubIntroducePageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function ClubIntroducePage({ searchParams }: ClubIntroducePageProps) {
  const params = await searchParams;
  const currentPage = Number(params.page) || 1;

  return (
    <CategoryArticleGrid
      tag="クラブ紹介"
      heading="クラブ紹介"
      baseUrl="/club_introduce"
      breadcrumbLabel="クラブ紹介"
      emptyEmoji="🏃"
      emptyDescription="クラブ紹介の記事をお届けします"
      currentPage={currentPage}
    />
  );
}
