import { PartyPopper } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { CheckoutOutcome } from '../hooks/useCheckoutResult';

interface CheckoutSuccessBannerProps {
  outcome: CheckoutOutcome;
  isMock: boolean;
}

export function CheckoutSuccessBanner({ outcome, isMock }: CheckoutSuccessBannerProps) {
  if (!outcome) return null;

  return (
    <Card className="animate-scale-in border-success/30 bg-success/5">
      <CardContent className="flex items-center gap-3 py-4">
        <PartyPopper className="h-6 w-6 shrink-0 text-success" aria-hidden="true" />
        <div>
          <p className="font-semibold text-success">
            {outcome === 'premium'
              ? 'Successfully upgraded to Premium'
              : 'Ticket boost applied successfully'}
          </p>
          <p className="text-sm text-muted-foreground">
            {isMock ? 'Simulated payment — no real charge.' : 'Thank you for your purchase.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
