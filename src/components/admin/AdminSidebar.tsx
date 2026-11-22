'use client';

import Link from 'next/link';
import { useState } from 'react';

export type AdminDestination = { name: string; href?: string; note?: string };
export type AdminGroup = { name: string; items: AdminDestination[] };

export function adminGroups(cycleId: string): AdminGroup[] {
  const cycle = '/admin/recruitment-portal';
  const inCycle = (part: string) => cycleId ? cycle + '/' + encodeURIComponent(cycleId) + '/' + part : cycle;
  return [
    { name: '', items: [{ name: 'Overview', href: '/admin' }] },
    { name: 'Teams', items: [{ name: 'Portfolio', href: '/admin/portfolio' }] },
    { name: 'Recruitment', items: [
      { name: 'Cycle setup', href: '/admin/recruitment/setup' }, { name: 'Applicants', href: inCycle('applicants') },
      { name: 'Reviews', href: inCycle('reviews') }, { name: 'Rankings', href: inCycle('rankings') },
      { name: 'Interviews', href: inCycle('slots') }, { name: 'Communications', href: inCycle('communications') },
      { name: 'Recruitment page', href: '/admin/recruitment' }, { name: 'Calibration', href: '/admin/calibration' },
    ] },
    { name: 'Meetings', items: [{ name: 'Meetings', href: '/admin/meetings' }, { name: 'Presenter screen', href: '/admin/meetings/presenter' }, { name: 'Attendance by member', href: '/admin/meetings/attendance' }] },
    { name: 'Events & conference', items: [
      { name: 'Events & registrations', href: '/admin/events' }, { name: 'Conference', href: '/admin/conference' },
      { name: 'Check-in scanner', href: '/conference/checkin' },
    ] },
    { name: 'Site', items: [
      { name: 'Site status', href: '/admin/site-status' }, { name: 'Site content', href: '/admin/content' }, { name: 'Hero', href: '/admin/hero' },
      { name: 'About', href: '/admin/about' }, { name: 'Join', href: '/admin/join' },
      { name: 'Member levels', href: '/admin/member-levels' }, { name: 'Projects', href: '/admin/projects' },
      { name: 'Internships', href: '/admin/internships' }, { name: 'People', href: '/admin/team' },
      { name: 'Companies', href: '/admin/companies' }, { name: 'Stories', href: '/admin/newsroom' },
      { name: 'Seasonal theme', href: '/admin/seasonal-theme' }, { name: 'Winter takeover', href: '/admin/winter-takeover' },
    ] },
    { name: 'Treasury', items: [{ name: 'Reimbursements', href: '/admin/treasury/reimbursements' }, { name: 'Dues', href: '/admin/treasury/dues' }] },
    { name: 'Members', items: [{ name: 'Users & roles', href: '/admin/users' }, { name: 'Permissions', href: '/admin/permissions' }] },
    { name: 'Comms', items: [{ name: 'Newsletter', href: '/admin/newsletter' }, { name: 'Notifications', href: '/admin/notifications' }, { name: 'Forms', href: '/admin/forms' }] },
    { name: 'System', items: [
      { name: 'Semester rollover', href: '/admin/rollover' }, { name: 'Audit log', href: '/admin/audit' },
      { name: 'Form analytics', href: '/admin/analytics/forms' }, { name: 'Website analytics', href: 'https://analytics.google.com' },
      { name: 'Settings', href: '/admin/settings' }, { name: 'Changelog', href: '/admin/changelog' },
    ] },
  ];
}

export function currentAdminDestination(groups: AdminGroup[], pathname: string) {
  const destinations = groups.flatMap(group => group.items.map(item => ({ ...item, group: group.name })));
  return destinations.filter(item => item.href && (item.href === pathname || (item.href !== '/admin' && pathname.startsWith(item.href + '/'))))
    .sort((a,b) => (b.href?.length || 0) - (a.href?.length || 0))[0];
}

export default function AdminSidebar({ groups, pathname, cycleSelector }: { groups: AdminGroup[]; pathname: string; cycleSelector: React.ReactNode }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const current = currentAdminDestination(groups, pathname);
  return <aside className="as" aria-label="Admin sections">
    <div className="as-top"><Link href="/"><img src="/redesign/assets/bc14532279f6ddb3.png" alt="AIBG home" /></Link><span>Admin</span></div>
    {groups.map(group => {
      const isOpen = !group.name || (expanded[group.name] ?? current?.group === group.name);
      return <div className="ag" key={group.name}>
        {group.name && <button className="ag-h" type="button" aria-expanded={isOpen} onClick={() => setExpanded({ ...expanded, [group.name]: !isOpen })}>
          {group.name}<svg className="chev" aria-hidden="true" viewBox="0 0 12 12"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        </button>}
        {isOpen && <div className="ag-i">{group.name === 'Recruitment' && !pathname.endsWith('/applicants') && pathname !== '/admin/recruitment/setup' && cycleSelector}{group.items.map(item => item.href ?
          <Link className="ai" key={item.name} href={item.href} aria-current={current?.name === item.name && current.group === group.name ? 'page' : undefined}>{item.name}</Link> :
          <span className="ai disabled" key={item.name} aria-disabled="true" title={item.note}>{item.name}<small>Unavailable</small></span>)}</div>}
      </div>;
    })}
  </aside>;
}
