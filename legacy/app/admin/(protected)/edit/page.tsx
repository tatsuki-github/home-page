import { redirect } from 'next/navigation';

// /admin/edit にアクセスした場合は管理画面一覧にリダイレクト
export default function EditIndexPage() {
  redirect('/admin');
}
