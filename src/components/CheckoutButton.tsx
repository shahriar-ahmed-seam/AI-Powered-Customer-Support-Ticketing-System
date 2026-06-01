'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { billingService, type CheckoutType } from '@/lib/services/billingService';
import { useMockStore } from '@/store/mockStore';
import { cn } from '@/lib/utils';
import type { ButtonProps } from '@/components/ui/button';

interface CheckoutButtonProps extends Omit<ButtonProps, 'onClick' | 'type'> {
  type: CheckoutType;
  ticketId?: string;
  label?: string;
}

export function CheckoutButton({
  type,
  ticketId,
  label = 'Checkout',
  className,
  variant = 'default',
  size = 'default',
  ...props
}: CheckoutButtonProps) {
  const router = useRouter();
  const { currentUser } = useMockStore();
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    if (!currentUser) {
      toast({ title: 'Please log in first', variant: 'destructive' });
      router.push('/login');
      return;
    }

    setIsLoading(true);
    try {
      const result = await billingService.createCheckoutSession(type, currentUser.id, ticketId);

      if (result.mock && result.success) {
        // Mock mode: show success toast and navigate
        toast({
          title: '🎉 Payment Simulated!',
          description:
            type === 'premium_subscription'
              ? 'Your account has been upgraded to Premium. Enjoy priority support!'
              : 'Your ticket has been boosted to urgent priority!',
          variant: 'success' as never,
        });
        if (result.url) {
          router.push(result.url);
        }
      } else if (result.url) {
        // Real mode: redirect to Stripe
        window.location.href = result.url;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Checkout failed';
      toast({ title: 'Checkout Error', description: msg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={cn('gap-2', className)}
      onClick={handleCheckout}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <CreditCard className="h-4 w-4" />
          {label}
        </>
      )}
    </Button>
  );
}
