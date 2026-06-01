'use client';

import Link from 'next/link';
import { Check, Crown, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CheckoutButton } from '@/components/CheckoutButton';
import { cn } from '@/lib/utils';
import { FREE_FEATURES, PREMIUM_FEATURES, PRICING } from '../config';

interface PlanCardsProps {
  isLoggedIn: boolean;
  isPremium: boolean;
}

function PriceTag({ price }: { price: number }) {
  return (
    <div className="text-right">
      <span className="nums text-3xl font-bold tracking-tight">${price}</span>
      <span className="text-sm text-muted-foreground">/mo</span>
    </div>
  );
}

export function PlanCards({ isLoggedIn, isPremium }: PlanCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {/* Free */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{PRICING.free.name}</span>
            <PriceTag price={PRICING.free.price} />
          </CardTitle>
          <CardDescription>{PRICING.free.tagline}</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 space-y-3">
          {FREE_FEATURES.map((feature) => (
            <div key={feature.text} className="flex items-center gap-3">
              {feature.included ? (
                <Check className="h-4 w-4 shrink-0 text-success" />
              ) : (
                <Minus className="h-4 w-4 shrink-0 text-muted-foreground/50" />
              )}
              <span
                className={cn(
                  'text-sm',
                  !feature.included && 'text-muted-foreground line-through'
                )}
              >
                {feature.text}
              </span>
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link href={isLoggedIn ? '/user' : '/login'}>
              {isLoggedIn ? 'Current plan' : 'Get started free'}
            </Link>
          </Button>
        </CardFooter>
      </Card>

      {/* Premium */}
      <Card
        elevation="medium"
        className="relative flex flex-col overflow-hidden border-primary/50"
      >
        <div className="absolute right-0 top-0 rounded-bl-lg bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">
          MOST POPULAR
        </div>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-warning" />
              {PRICING.premium.name}
            </span>
            <PriceTag price={PRICING.premium.price} />
          </CardTitle>
          <CardDescription>{PRICING.premium.tagline}</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 space-y-3">
          {PREMIUM_FEATURES.map((feature) => (
            <div key={feature.text} className="flex items-center gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <feature.icon className="h-3.5 w-3.5 text-primary" />
              </span>
              <span className="text-sm">{feature.text}</span>
            </div>
          ))}
        </CardContent>
        <CardFooter>
          {isPremium ? (
            <div className="flex w-full items-center justify-center gap-2 rounded-lg border border-success/20 bg-success/10 p-3">
              <Crown className="h-4 w-4 text-warning" />
              <span className="text-sm font-medium text-success">You are a Premium member</span>
            </div>
          ) : (
            <CheckoutButton
              type="premium_subscription"
              label={`Upgrade to Premium — $${PRICING.premium.price}/mo`}
              className="w-full"
              size="lg"
            />
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
