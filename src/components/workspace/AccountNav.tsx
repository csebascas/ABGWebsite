'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { canAccessMemberDashboard } from '@/lib/roles';
import './account-nav.css';

export function AccountNav({ area }: { area: 'Member hub' | 'Applicant portal' }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const roles = session?.user?.roles || [];
  const links = [
    ...(area === 'Member hub' || canAccessMemberDashboard(roles) ? [['Hub', '/member']] : []),
    ...(area === 'Member hub' ? [['Recruiting', '/member/recruiting']] : [
      ['Application', '/portal'], ['Recruiting events', '/portal/recruiting'],
    ]),
    ['Profile', '/profile'],
    ...(roles.includes('ADMIN') ? [['Admin', '/admin']] : []),
  ];
  const name = session?.user?.name || '';
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word.charAt(0)).join('');
  return (
    <header className="workspace-account-nav">
      <div>
        <Link className="workspace-brand" href="/" aria-label="AI Business Group home">
          <img src="/redesign/assets/bc14532279f6ddb3.png" alt="AIBG" /><span>{area}</span>
        </Link>
        <nav aria-label="Account">
          {links.map(([label, href]) => (
            <Link key={href} href={href} aria-current={pathname === href || (href === '/portal/recruiting' && pathname === '/portal/schedule') ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="workspace-identity">
          {name && <><i aria-hidden="true">{initials}</i><span>{name.split(' ')[0]}</span></>}
          <button type="button" onClick={() => signOut({ callbackUrl: '/' })}>Sign out</button>
        </div>
      </div>
    </header>
  );
}
