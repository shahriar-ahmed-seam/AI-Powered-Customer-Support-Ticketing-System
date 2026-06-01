'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, Crown, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardLayout } from '@/components/NavBar';
import { useMockStore } from '@/store/mockStore';
import { IS_MOCK } from '@/config/app';
import {
  BoostBanner,
  CheckoutSuccessBanner,
  PlanCards,
  PricingFaq,
  useCheckoutResult,
} from '@/features/billing';

function PricingContent() {
  const currentUser = useMockStore((s) => s.currentUser);
  const outcome = useCheckoutResult();

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <header className="space-y-3 text-center">
          <Badge variant="info" className="mx-auto">
            <Crown className="h-3 w-3" /> Simple, transparent pricing
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight">Choose your support plan</h1>
          <p className="mx-auto max-w-lg text-muted-foreground">
            Get instant AI-powered support on any plan. Upgrade to Premium for faster SLAs and
            dedicated human agents.
          </p>
          {IS_MOCK && (
            <Badge variant="warning" className="mx-auto">
              <Zap className="h-3 w-3" /> Mock mode — payments are simulated, no charges
            </Badge>
          )}
        </header>

        <CheckoutSuccessBanner outcome={outcome} isMock={IS_MOCK} />

        <PlanCards isLoggedIn={!!currentUser} isPremium={!!currentUser?.is_premium} />

        <BoostBanner />

        <PricingFaq />

        <Button asChild variant="ghost" size="sm">
          <Link href="/user">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </DashboardLayout>
  );
}

function PricingFallback() {
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-6 w-48 rounded-full" />
          <Skeleton className="mx-auto h-9 w-80" />
          <Skeleton className="mx-auto h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-[460px] w-full rounded-lg" />
          <Skeleton className="h-[460px] w-full rounded-lg" />
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<PricingFallback />}>
      <PricingContent />
    </Suspense>
  );
}
