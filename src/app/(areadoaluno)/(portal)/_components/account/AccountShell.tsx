'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Header } from '@/app/_shared/components/layout/Header';
import { useAuth } from '@/app/_shared/components/providers/AuthProvider';
import { PasswordChange } from './PasswordChange';

export function AccountShell({ children, title }: { children: React.ReactNode; title: string }) {
  const { user, loading } = useAuth(); const router = useRouter();
  useEffect(() => { if (!loading && !user) router.replace(`/login?returnTo=${encodeURIComponent(location.pathname)}`); }, [loading, user, router]);
  if (loading || !user) return <main className="min-h-screen bg-gaucho-cream"><Header /><div className="mx-auto max-w-6xl px-6 pt-40"><div className="h-64 animate-pulse rounded-xl bg-black/10" /></div></main>;
  return <main className="cg-mobile-layout cg-account min-h-screen bg-gaucho-paper text-black"><Header /><section className="cg-mobile-content mx-auto max-w-6xl px-4 pb-12 pt-28 sm:px-6 sm:pb-24 sm:pt-36">{user.mustChangePassword ? <PasswordChange name={user.name} /> : <><h1 className="mb-6 font-display text-3xl font-black sm:text-4xl md:text-5xl">{title}</h1>{children}</>}</section></main>;
}
