'use client';

import { AccountNav } from '@/components/workspace/AccountNav';
import AccessMessage from '../auth/AccessMessage';
import { ReactNode, useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  HomeIcon, 
  DocumentTextIcon,
  CalendarDaysIcon,
  ClockIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';

// Import portal-specific styles
import './portal.css';

interface PortalLayoutProps {
  children: ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/portal', label: 'Dashboard', icon: HomeIcon },
  { href: '/portal/application', label: 'Application', icon: DocumentTextIcon },
  { href: '/portal/events', label: 'Events', icon: CalendarDaysIcon },
  { href: '/portal/recruiting', label: 'Recruiting events', icon: ClockIcon },
];

export default function PortalLayout({ children }: PortalLayoutProps) {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  const [returnPath, setReturnPath] = useState('');
  useEffect(() => {
    const update = () => setReturnPath(window.location.pathname + window.location.search + window.location.hash);
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, [pathname]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    document.body.classList.add('portal-page');
    return () => document.body.classList.remove('portal-page');
  }, [status]);

  if (status === 'loading') {
    return (
      <div className="portal-container min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="portal-spinner mx-auto"></div>
          <p className="mt-2 portal-loading-text">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <AccessMessage
        section="Recruiting"
        title="Sign in to see this page"
        message="Use your @umich.edu account to access your application and manage your recruiting events."
        action="Sign in"
        href={'/auth/signin?callbackUrl=' + encodeURIComponent(returnPath || pathname || '/portal')}
      />
    );
  }

  if (pathname === '/portal/recruiting' || pathname === '/portal/schedule') {
    return (
      <div className="portal-container workspace-recruiting">
        <AccountNav area="Applicant portal" />
        <main>{children}</main>
      </div>
    );
  }

  return (
    <div className="portal-container min-h-screen">
      {/* Top Header */}
      <header className="portal-header sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/portal" className="flex items-center gap-3 group">
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              AIBG
            </span>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Applicant Portal
            </span>
          </Link>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium portal-text-primary">{session.user?.name}</p>
              <p className="text-xs portal-text-muted">{session.user?.email}</p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="p-2 portal-btn-ghost"
              title="Sign out"
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Navigation Tabs */}
        <nav className="portal-nav flex gap-1 mb-6">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/portal' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`portal-nav-item flex items-center gap-2 ${isActive ? 'active' : ''}`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Main Content */}
        <main>{children}</main>
      </div>
    </div>
  );
}
