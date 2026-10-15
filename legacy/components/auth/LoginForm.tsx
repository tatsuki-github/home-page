"use client";

import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';

interface LoginFormProps {
  callbackUrl?: string;
}

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const searchParams = useSearchParams();

  const handleGoogle = () => {
    const url = callbackUrl || searchParams.get('callbackUrl') || '/admin';
    // OAuth フローに任せてリダイレクト
    signIn('google', { callbackUrl: url });
  };

  return (
    <div className="space-y-6">
      <Button onClick={handleGoogle} fullWidth size="lg">
        Google でログイン
      </Button>
    </div>
  );
}
