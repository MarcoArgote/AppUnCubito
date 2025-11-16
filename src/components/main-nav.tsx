'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Truck, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function MainNav({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  const pathname = usePathname();

  const routes = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      href: '/trips',
      label: 'Trips',
      icon: Truck,
    },
    {
      href: '/expenses',
      label: 'Expenses',
      icon: Wallet,
    },
  ];

  return (
    <nav
      className={cn('flex flex-col space-y-2 p-2 lg:p-4', className)}
      {...props}
    >
      {routes.map((route) => (
        <Link
          key={route.href}
          href={route.href}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
            pathname === route.href && 'bg-primary/10 text-primary'
          )}
        >
          <route.icon className="h-4 w-4" />
          {route.label}
        </Link>
      ))}
    </nav>
  );
}
