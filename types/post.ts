export interface PostMetadata {
  title: string;
  date: string;
  excerpt?: string;
  slug: string;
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
}

