export type PostCategory = 'race' | 'stadium' | 'training' | 'article';

/** Blob/JSON 保存用の記事スキーマ。repository と storage で共通利用する。 */
export interface JsonPost {
  title: string;
  date: string;
  slug: string;
  excerpt?: string;
  category?: PostCategory;
  tags?: string[];
  thumbnail?: string;
  hasAsukiSticker?: boolean;
  published?: boolean;
  content: string;
  htmlContent?: string;
}

export interface PostMetadata {
  title: string;
  date: string;
  excerpt?: string;
  slug: string;
  category?: PostCategory;
  tags?: string[];
  thumbnail?: string;
  hasAsukiSticker?: boolean;
  published?: boolean;
}

export interface Post extends PostMetadata {
  content: string;
  htmlContent?: string;
}

export interface PostFormData {
  title: string;
  slug: string;
  date: string;
  excerpt?: string;
  content: string;
  category?: PostCategory;
  tags?: string[];
  thumbnail?: string;
  hasAsukiSticker?: boolean;
  published?: boolean;
}

export interface SearchFilters {
  tags?: string[];
  category?: PostCategory;
}

