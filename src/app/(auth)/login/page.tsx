'use client';

import { Bot, Lock, Sparkles, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { AuthForm, QuickAccessPanel } from '@/features/auth';
import { APP_NAME, APP_TAGLINE, IS_MOCK } from '@/config/app';

const HIGHLIGHTS = [
  { icon: Sparkles, label: 'AI triage' },
  { icon: Zap, label: 'Real-time' },
  { icon: Lock, label: 'Secure RLS' },
];

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      {/* Ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-background via-background to-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]"
      />

      <div className="w-full max-w-md space-y-6">
        {/* Brand */}
        <header className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-glow-primary">
            <Bot className="h-7 w-7 text-primary-foreground" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight">{APP_NAME}</h1>
            <p className="text-sm text-muted-foreground">{APP_TAGLINE}</p>
          </div>
          {IS_MOCK && (
            <Badge variant="warning">
              <Zap className="h-3 w-3" /> Mock mode — no account needed
            </Badge>
          )}
        </header>

        <AuthForm />

        {IS_MOCK && <QuickAccessPanel />}

        {/* Highlights */}
        <ul className="grid grid-cols-3 gap-3 text-center">
          {HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-1.5 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground"
            >
              <Icon className="h-4 w-4 text-primary" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
