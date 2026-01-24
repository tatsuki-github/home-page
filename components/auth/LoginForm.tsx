'use client';

import { signIn } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { FormField } from '@/components/ui/FormField';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Button } from '@/components/ui/Button';

interface LoginFormProps {
  callbackUrl?: string;
}

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    startTransition(async () => {
      try {
        const result = await signIn('credentials', {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          setError('メールアドレスまたはパスワードが正しくありません。');
          return;
        }

        // ログイン成功
        const url = callbackUrl || searchParams.get('callbackUrl') || '/admin';
        router.push(url);
        router.refresh();
      } catch (err) {
        setError('ログイン中にエラーが発生しました。もう一度お試しください。');
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <ErrorMessage message={error} />}

      <FormField
        label="メールアドレス"
        name="email"
        type="email"
        required
        autoComplete="email"
        disabled={isPending}
        labelClassName="normal-case"
      />

      <FormField
        label="パスワード"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        disabled={isPending}
        labelClassName="normal-case"
      />

      <Button type="submit" isLoading={isPending} fullWidth size="lg">
        ログイン
      </Button>
    </form>
  );
}
