import { CategoryArticleGrid } from '@/components/ui/CategoryArticleGrid';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FABPROマラソン部 | 福岡ランナーズ基地',
  description: 'FABPROマラソン部の活動レポート・大会結果の記事一覧。',
};

interface FabproMarathonPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function FabproMarathonPage({ searchParams }: FabproMarathonPageProps) {
  const params = await searchParams;
  const currentPage = Number(params.page) || 1;

  return (
    <CategoryArticleGrid
      tag="FABPROマラソン部"
      heading="FABPROマラソン"
      baseUrl="/fabpro_marathon"
      breadcrumbLabel="FABPROマラソン部"
      emptyEmoji="🏅"
      emptyDescription="FABPROマラソン部の活動レポートをお届けします"
      currentPage={currentPage}
    />
  );
}
