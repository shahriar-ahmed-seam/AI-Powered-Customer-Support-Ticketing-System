import { Skeleton } from '@/components/ui/skeleton';
import { BOARD_COLUMNS } from '../config';

export function BoardSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:flex sm:overflow-x-auto sm:pb-4"
      aria-busy="true"
      aria-live="polite"
    >
      {BOARD_COLUMNS.map((column) => (
        <div key={column.id} className="w-full sm:min-w-[280px] sm:max-w-xs sm:flex-1">
          <Skeleton className="mb-2 h-10 w-full rounded-lg" />
          <div className="space-y-2 rounded-lg border border-dashed border-border/70 bg-muted/20 p-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
