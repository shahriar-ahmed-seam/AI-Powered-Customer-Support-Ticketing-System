import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';

const fontSans = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://supportai.example.com'),
  title: {
    default: 'SupportAI — AI-Powered Customer Support Ticketing',
    template: '%s · SupportAI',
  },
  description:
    'A production-ready SaaS customer support ticketing system powered by AI. Submit tickets, get instant AI responses, and track resolutions in real-time.',
  keywords: ['customer support', 'AI', 'ticketing', 'helpdesk', 'SaaS'],
  authors: [{ name: 'SupportAI' }],
  openGraph: {
    title: 'SupportAI — AI-Powered Customer Support Ticketing',
    description:
      'Submit tickets, get instant AI responses, and track resolutions in real-time.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0e16' },
  ],
  colorScheme: 'dark light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn('dark', fontSans.variable, fontMono.variable)} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
