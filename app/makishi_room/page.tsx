import { CategoryArticleGrid } from '@/components/ui/CategoryArticleGrid';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'まきしの部屋 | 福岡ランナーズ基地',
  description: 'まきしによるランニングコラム・エッセイ。レポート記事一覧。',
};

interface MakishiRoomPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function MakishiRoomPage({ searchParams }: MakishiRoomPageProps) {
  const params = await searchParams;
  const currentPage = Number(params.page) || 1;

  return (
    <CategoryArticleGrid
      tag="まきしの部屋"
      heading="まきしの部屋"
      baseUrl="/makishi_room"
      breadcrumbLabel="まきしの部屋"
      emptyEmoji="✍️"
      emptyDescription="まきしの部屋のレポートをお届けします"
      currentPage={currentPage}
    />
  );
}
