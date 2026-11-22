import { Overview } from '@/components/admin/board/Overview';
import './overview.css';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getDb } from '@/lib/mongodb';
import { getActiveCycle } from '@/lib/recruitment/db';
import { getAuditLogs } from '@/lib/audit';
import { EXEC_ROLES } from '@/lib/roles';

export default async function AdminOverview() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/auth/signin?callbackUrl=%2Fadmin');
  if (!session.user.roles.includes('ADMIN')) redirect('/auth/unauthorized');
  const db = await getDb();
  const cycle = await getActiveCycle();
  const cycleId = cycle?._id;
  const recruitmentUrl = '/admin/recruitment-portal' + (cycleId ? '/' + encodeURIComponent(cycleId) : '');
  const applications = db.collection('recruitment_applications');
  const [members, waiting, invited, confirmed, audit] = await Promise.all([
    db.collection('users').countDocuments({ roles: { $in: ['GENERAL_MEMBER', 'PROJECT_TEAM_MEMBER', ...EXEC_ROLES] } }),
    cycleId ? applications.countDocuments({ cycleId, stage: { $in: ['submitted', 'under_review'] } }) : 0,
    cycleId ? applications.find({ cycleId, stage: { $in: ['interview_round1', 'interview_round2'] } }).project({ userId: 1, stage: 1 }).toArray() : [],
    cycleId ? db.collection('recruitment_bookings').find({ cycleId, slotKind: { $in: ['interview_round1', 'interview_round2'] }, status: { $in: ['confirmed', 'completed'] } }).project({ userId: 1, slotKind: 1 }).toArray() : [],
    getAuditLogs({ limit: 5 }),
  ]);
  const booked = new Set(confirmed.map(b => b.userId + '/' + b.slotKind));
  const unscheduled = invited.filter(a => !booked.has(a.userId + '/' + a.stage)).length;
  const hour = Number(new Intl.DateTimeFormat('en-US',{ hour: '2-digit', hourCycle: 'h23', timeZone: 'America/Detroit' }).format(new Date()));
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const inCycle = (section: string) => cycleId ? recruitmentUrl + '/' + section : recruitmentUrl;
  return <Overview
    allowSample={process.env.NODE_ENV === 'development' && session.user.isLocalPersona === true}
    greeting={greeting + ', ' + (session.user.name || 'Admin').split(' ')[0]}
    members={members}
    needs={[
      { label: 'teams need attention in the Portfolio', href: '/admin/portfolio' },
      { label: 'applications waiting for review', count: waiting, href: inCycle('reviews') },
      { label: 'interviews without a slot', count: unscheduled, href: inCycle('slots') },
      { label: 'dues payments to approve', href: '/admin/treasury/dues' },
      { label: 'meetings without attendance taken', href: '/admin/meetings' },
      { label: 'requests to appear on the People page', href: '/admin/team' },
      { label: 'recruitment emails scheduled for review', href: inCycle('communications') },
      { label: 'newsletter drafts ready to send', href: '/admin/newsletter' },
    ]}
    activity={audit.logs.map(entry => ({
      text: entry.userEmail + ' · ' + entry.action.replace(/[._]/g, ' '),
      when: new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Detroit' }),
    }))}
  />;
}
