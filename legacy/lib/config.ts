import path from 'path';

export const config = {
  posts: {
    directory: process.env.POSTS_DIRECTORY || path.join(process.cwd(), 'content', 'posts'),
    /** 移行スクリプト用（Azure articles コンテナ名） */
    articlesContainerName: process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles',
  },
  validation: {
    slug: {
      pattern: /^[a-z0-9-]+$/,
      minLength: 1,
      maxLength: 100,
    },
    title: {
      minLength: 1,
      maxLength: 200,
    },
    excerpt: {
      maxLength: 500,
    },
  },
  defaults: {
    dateFormat: 'yyyy-MM-dd',
  },
} as const;

