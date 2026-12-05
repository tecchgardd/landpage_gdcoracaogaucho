import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Minha Conta | Coração Gaúcho',
  robots: { index: false, follow: false }
};

export default function StudentAreaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
