import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { LoginForm } from '@/components/auth/LoginForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ログイン',
  description: '管理画面へのログイン',
};

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getSession();
  const params = await searchParams;
  
  // 既にログインしている場合は管理画面にリダイレクト
  if (session) {
    redirect(params.callbackUrl || '/admin');
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-black dark:to-zinc-950 font-sans flex items-center justify-center">
      <main className="max-w-md w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8 border border-zinc-200 dark:border-zinc-800">
          <h1 className="text-3xl font-bold text-black dark:text-zinc-50 mb-6 text-center">
            ログイン
          </h1>
          <LoginForm callbackUrl={params.callbackUrl} />
        </div>
      </main>
    </div>
  );
}

