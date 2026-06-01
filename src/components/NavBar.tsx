'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  TicketIcon,
  LayoutDashboard,
  KanbanSquare,
  CreditCard,
  LogOut,
  Bot,
  Shield,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useMockStore } from '@/store/mockStore';

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

export function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout } = useMockStore();

  const handleLogout = async () => {
    if (IS_MOCK) {
      logout();
      router.push('/login');
    } else {
      const { authService } = await import('@/lib/services/authService');
      await authService.logout();
      router.push('/login');
    }
  };

  const isAgent = currentUser?.role === 'agent' || currentUser?.role === 'admin';

  const navLinks = [
    {
      href: '/user',
      label: 'My Tickets',
      icon: TicketIcon,
      show: true,
    },
    {
      href: '/agent/board',
      label: 'Kanban Board',
      icon: KanbanSquare,
      show: isAgent,
    },
    {
      href: '/pricing',
      label: 'Pricing',
      icon: CreditCard,
      show: true,
    },
  ];

  return (
    <nav className="surface-glass sticky top-0 z-40 w-full border-b border-border">
      <div className="container mx-auto flex h-14 max-w-7xl items-center px-4">
        {/* Logo */}
        <Link
          href="/user"
          className="mr-6 flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary shadow-glow-primary">
            <Bot className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="hidden text-sm font-bold tracking-tight sm:block">SupportAI</span>
          {IS_MOCK && (
            <Badge variant="warning" className="hidden sm:flex">
              Mock Mode
            </Badge>
          )}
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-1 flex-1">
          {navLinks
            .filter((l) => l.show)
            .map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant={pathname.startsWith(link.href) ? 'secondary' : 'ghost'}
                  size="sm"
                  className="gap-2"
                >
                  <link.icon className="h-4 w-4" />
                  <span className="hidden sm:block">{link.label}</span>
                </Button>
              </Link>
            ))}
        </div>

        {/* User Info */}
        <div className="flex items-center gap-2">
          {currentUser && (
            <div className="flex items-center gap-2 text-sm">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 ring-1 ring-inset ring-primary/15">
                {isAgent ? (
                  <Shield className="h-4 w-4 text-primary" />
                ) : (
                  <User className="h-4 w-4 text-primary" />
                )}
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-medium leading-none">
                  {currentUser.full_name || currentUser.email}
                </p>
                <p className="text-xs capitalize text-muted-foreground">{currentUser.role}</p>
              </div>
              {currentUser.is_premium && (
                <Badge variant="info" className="hidden md:flex">
                  Premium
                </Badge>
              )}
            </div>
          )}
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </nav>
  );
}

// Dashboard layout wrapper
export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main className="container mx-auto max-w-7xl px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
