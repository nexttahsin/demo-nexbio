'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '◈' },
  { href: '/dashboard/editor', label: 'Editor', icon: '✦' },
  { href: '/dashboard/templates', label: 'Templates', icon: '❖' },
  { href: '/dashboard/analytics', label: 'Analytics', icon: '◆' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙' },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-background border-r border-border flex flex-col z-40">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <Link href="/" className="text-xl font-bold tracking-tight">
          NEXBIO
        </Link>
      </div>

      <nav className="flex-1 py-4 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-white text-black font-medium'
                      : 'text-muted hover:text-white hover:bg-card'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-3 border-t border-border">
        <Link
          href="/dashboard/upgrade"
          className="block w-full text-center py-2.5 px-4 rounded-lg border border-border text-sm text-muted hover:text-white hover:bg-card transition-colors"
        >
          Upgrade to Pro
        </Link>
      </div>
    </aside>
  );
}
