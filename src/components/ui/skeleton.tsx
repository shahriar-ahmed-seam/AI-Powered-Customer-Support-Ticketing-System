import { cn } from '@/lib/utils';

/**
 * Layout-matched loading placeholder with a subtle shimmer sweep.
 * Respects prefers-reduced-motion via the global media query.
 */
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('relative overflow-hidden rounded-md bg-muted/60', className)}
      aria-hidden="true"
      {...props}
    >
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/[0.06] to-transparent motion-safe:animate-shimmer" />
    </div>
  );
}

export { Skeleton };
