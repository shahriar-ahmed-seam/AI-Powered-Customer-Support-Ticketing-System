'use client';

import { Shield, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '../hooks/useAuth';

/**
 * Mock-mode-only quick login shortcuts for demoing user vs agent surfaces.
 */
export function QuickAccessPanel() {
  const { isLoading, quickLogin } = useAuth();

  return (
    <Card className="border-dashed border-warning/40 bg-warning/5">
      <CardContent className="pt-6">
        <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Mock mode — quick access
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => quickLogin('user')}
            disabled={isLoading}
          >
            <User className="h-3.5 w-3.5" />
            Login as user
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => quickLogin('agent')}
            disabled={isLoading}
          >
            <Shield className="h-3.5 w-3.5" />
            Login as agent
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Demo users: <code className="font-mono">alice@example.com</code> (user) ·{' '}
          <code className="font-mono">carol@support.com</code> (agent)
        </p>
      </CardContent>
    </Card>
  );
}
