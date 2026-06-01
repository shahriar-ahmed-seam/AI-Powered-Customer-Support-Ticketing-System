import Link from 'next/link';
import { Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PRICING } from '../config';

export function BoostBanner() {
  return (
    <Card className="border-dashed border-warning/40">
      <CardContent className="flex flex-col items-start gap-4 py-6 sm:flex-row sm:items-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-warning/10">
          <Zap className="h-6 w-6 text-warning" />
        </span>
        <div className="flex-1">
          <h3 className="flex items-center gap-2 font-semibold">
            One-time ticket boost
            <Badge variant="warning">${PRICING.boost.price} one-time</Badge>
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Have a critical issue that can&apos;t wait? Boost any ticket to urgent priority — it
            jumps to the top of the agent queue and all agents are notified immediately.
          </p>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link href="/user">
            <Zap className="h-4 w-4" />
            Boost a ticket
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
