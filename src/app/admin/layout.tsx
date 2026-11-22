'use client';
import { useSession } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminSidebar, { adminGroups, currentAdminDestination } from '@/components/admin/AdminSidebar';
import {AdminCycleContext} from '@/components/admin/board/Board';
import AdminHeader from '@/components/admin/AdminHeader';
import type { RecruitmentCycle } from '@/types/recruitment';
import './admin.css';
import './workspace.css';
import './board-views.css';
import './nested-views.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname() || '/admin';
  const router = useRouter();
  const [light, setLight] = useState(false);
  const [cycleError,setCycleError] = useState<string>();
  const [cycles, setCycles] = useState<RecruitmentCycle[]>([]);
  const [selectedCycle, setSelectedCycle] = useState('');
  const admin = session?.user?.roles?.includes('ADMIN') === true;
  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth/signin?callbackUrl=' + encodeURIComponent(pathname));
    if (status === 'authenticated' && !admin) router.replace('/auth/unauthorized');
  }, [status, admin, router, pathname]);
  useEffect(() => { setLight(localStorage.getItem('aibgAdminTheme') === 'light'); }, []);
  useEffect(() => {
    if (!admin) return;
    const controller = new AbortController();
    fetch('/api/admin/recruitment/cycles', { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('Unable to load cycles.'); return r.json(); }).then(rows => { if (Array.isArray(rows)) setCycles(rows); })
      .catch(() => { if (!controller.signal.aborted) setCycleError('Unable to load cycles.'); });
    return () => controller.abort();
  }, [admin]);
  if (!admin) return <div className="admin-loading" role="status">{status === 'loading' ? 'Loading workspace…' : 'Checking access…'}</div>;
  const routeCycle = pathname.split('/')[3];
  const cycleId = cycles.find(c => c._id === routeCycle)?._id || selectedCycle || cycles.find(c => c.isActive)?._id || cycles[0]?._id || '';
  const groups = adminGroups(cycleId);
  const current = currentAdminDestination(groups, pathname);
  const cycleSelector = cycles.length > 0 ? <select className="cyc" aria-label="Recruitment cycle" value={cycleId} onChange={e => {
    setSelectedCycle(e.target.value);
    if (pathname.startsWith('/admin/recruitment-portal/') && routeCycle) router.push(pathname.replace('/' + routeCycle, '/' + encodeURIComponent(e.target.value)));
  }}>{cycles.map(c => <option value={c._id} key={c._id}>{c.name}</option>)}</select> : null;
  const customView = ['/admin', '/admin/portfolio', '/admin/calibration', '/admin/rollover', '/admin/treasury/dues', '/admin/treasury/reimbursements', '/admin/recruitment/setup', '/admin/member-levels', '/admin/seasonal-theme', '/admin/hero', '/admin/site-status', '/admin/meetings', '/admin/meetings/presenter', '/admin/meetings/attendance'].includes(pathname) || /^\/admin\/recruitment-portal\/[^/]+\/applicants$/.test(pathname);
  return <AdminCycleContext.Provider value={{cycles,cycleId,select:setSelectedCycle,error:cycleError}}><div className={'adm' + (light ? ' light' : '')}>
    <AdminSidebar key={current?.group || 'overview'} groups={groups} pathname={pathname} cycleSelector={cycleSelector} />
    <div className="am">
      <div className="mbar2"><select aria-label="Admin section" value={current?.href || ''} onChange={e => router.push(e.target.value)}>
        {groups.map(group => <optgroup key={group.name} label={group.name || 'Admin'}>{group.items.map(item =>
          <option key={item.name} value={item.href || item.name} disabled={!item.href}>{item.name}{item.href ? '' : ' · unavailable'}</option>)}</optgroup>)}
      </select>{current?.group === 'Recruitment' && cycleSelector}</div>
      <AdminHeader groups={groups} pathname={pathname} name={session?.user?.name || 'Admin'} email={session?.user?.email || ''} light={light}
        toggleTheme={() => { localStorage.setItem('aibgAdminTheme', light ? 'dark' : 'light'); setLight(!light); }} />
      <main className={customView ? 'av2 workspace-view' : 'av2 admin-page existing-view'} key={pathname}>{children}</main>
    </div>
  </div></AdminCycleContext.Provider>;
}
