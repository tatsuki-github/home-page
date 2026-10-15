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
    <div className="min-h-screen bg-gradient-to-b from-[var(--neutral-50)] to-white font-sans flex items-center justify-center">
      <main className="max-w-md w-full mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12">
        <div className="bg-white rounded-lg p-8 border border-[var(--neutral-200)]" style={{ boxShadow: 'var(--shadow-lg)' }}>
          <h1 className="text-3xl font-bold text-[var(--neutral-900)] mb-6 text-center">
            ログイン
          </h1>
          <LoginForm callbackUrl={params.callbackUrl} />
        </div>
      </main>
    </div>
  );
}

