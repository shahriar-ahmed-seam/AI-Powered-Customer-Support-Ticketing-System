'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from '@/hooks/use-toast';

export type CheckoutOutcome = 'premium' | 'boost' | null;

/**
 * Reads ?mock_success / ?type query params and fires a one-time success toast.
 * Returns the resolved outcome so the page can render a confirmation banner.
 */
export function useCheckoutResult(): CheckoutOutcome {
  const searchParams = useSearchParams();
  const success = searchParams.get('mock_success') === 'true';
  const type = searchParams.get('type');
  const firedRef = useRef(false);

  const outcome: CheckoutOutcome = success
    ? type === 'premium'
      ? 'premium'
      : type === 'boost'
        ? 'boost'
        : null
    : null;

  useEffect(() => {
    if (!outcome || firedRef.current) return;
    firedRef.current = true;

    if (outcome === 'premium') {
      toast({
        title: 'Welcome to Premium',
        description: 'Your account is upgraded. Enjoy priority support with a 1-hour SLA.',
      });
    } else {
      toast({
        title: 'Ticket boosted',
        description: 'Your ticket was moved to urgent priority.',
      });
    }
  }, [outcome]);

  return outcome;
}
