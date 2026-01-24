'use client';

import { deletePostAction } from '@/app/actions/posts';

interface DeletePostButtonProps {
  slug: string;
}

export function DeletePostButton({ slug }: DeletePostButtonProps) {
  const handleDelete = async () => {
    if (!confirm('この記事を削除してもよろしいですか？')) {
      return;
    }
    
    const formData = new FormData();
    await deletePostAction(slug);
  };

  return (
    <form action={deletePostAction.bind(null, slug)}>
      <button
        type="submit"
        onClick={(e) => {
          if (!confirm('この記事を削除してもよろしいですか？')) {
            e.preventDefault();
          }
        }}
        className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-all duration-200 shadow-md hover:shadow-lg text-sm"
      >
        削除
      </button>
    </form>
  );
}

