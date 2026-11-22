import { cache } from 'react';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import { ObjectId } from 'mongodb';
import { authOptions } from '@/lib/auth';
import { getDb } from '@/lib/mongodb';
import { canAccessMemberDashboard } from '@/lib/roles';
import { getActiveCycle, getSlotsByHostEmail } from '@/lib/recruitment/db';

export const requireMember = cache(async function requireMember(path: string) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) redirect('/auth/signin?callbackUrl=' + encodeURIComponent(path));
  const roles = session.user.roles ?? [];
  if (!canAccessMemberDashboard(roles)) redirect('/auth/unauthorized');
  return { email: email.toLowerCase(), roles, name: session.user.name || email.split('@')[0] };
});

export const getMemberProfile = cache(async function getMemberProfile(email: string) {
  const db = await getDb();
  const user = await db.collection('users').findOne({ email }, { projection: { teamMemberId: 1, profile: 1 } });
  const id = user?.teamMemberId;
  const teamMember = id && ObjectId.isValid(id)
    ? await db.collection('TeamMember').findOne({ _id: new ObjectId(id) })
    : null;
  return { user, teamMember };
});

export async function getMemberProjects(email: string) {
  const db = await getDb();
  const { teamMember } = await getMemberProfile(email);
  if (!teamMember) return [];
  const projectTags = [teamMember.project, ...(Array.isArray(teamMember.projects) ? teamMember.projects : [])]
    .filter((tag): tag is string => typeof tag === 'string' && Boolean(tag.trim()));
  const memberIds = [teamMember._id.toString(), teamMember.id].filter(Boolean);
  const assignedIds = await db.collection('ProjectTeamMember').distinct('projectId', {
    $or: [{ memberId: { $in: memberIds } }, { teamMemberId: { $in: memberIds } }],
  });
  const linkedProjectIds = assignedIds.filter(id => typeof id === 'string' && id.length > 0);
  return db.collection('Project').find({
    $or: [
      { published: true, title: { $in: projectTags } },
      { published: true, id: { $in: projectTags } },
      // Private project membership comes from the project roster managed by admins.
      { 'teamMembers.memberId': { $in: memberIds } },
      { id: { $in: linkedProjectIds } },
    ],
  }).project({ title: 1, id: 1, published: 1, status: 1, objectives: 1, description: 1, teamMembers: 1 }).sort({ title: 1 }).toArray();
}

export async function getTeamSpace(email: string, slug: string) {
  const projects = await getMemberProjects(email);
  const project = projects.find(p => (p.id || p._id.toString()) === slug);
  if (!project) notFound();
  const db = await getDb();
  const tags = [project.title, project.id].filter(Boolean);
  const assignments = project.id ? await db.collection('ProjectTeamMember')
    .find({ projectId: project.id }).project({ memberId: 1, teamMemberId: 1 }).toArray() : [];
  const memberRefs = [...(Array.isArray(project.teamMembers) ? project.teamMembers : []), ...assignments];
  const identifiers = memberRefs.map(m => m?.memberId || m?.teamMemberId).filter(id => typeof id === 'string' && id.length > 0);
  const linkedIds = identifiers.filter(id => ObjectId.isValid(id)).map(id => new ObjectId(id));
  const roster = await db.collection('TeamMember').find({
    $or: [
      ...(project.published ? [
        { active: { $ne: false }, projects: { $in: tags } },
        { active: { $ne: false }, project: { $in: tags } },
      ] : []),
      { _id: { $in: linkedIds } },
      { id: { $in: identifiers } },
    ],
  }).project({ name: 1, role: 1 }).sort({ name: 1 }).toArray();
  return { project, roster };
}

export async function getMemberSchedule(email: string) {
  const db = await getDb();
  const cycle = await getActiveCycle();
  const [slots, legacy] = await Promise.all([
    getSlotsByHostEmail(email, cycle?._id),
    db.collection('CoffeeChat').find({ hostEmail: email }, { projection: { title: 1, startTime: 1, location: 1, capacity: 1, isOpen: 1, 'signups.userEmail': 1 } }).collation({ locale: 'en', strength: 2 }).toArray(),
  ]);
  const items = [
    ...slots.map(s => ({ id: String(s._id), kind: s.kind, title: s.kind === 'coffee_chat' ? 'Coffee chat' : s.kind === 'interview_round1' ? 'Round 1 interview' : 'Round 2 interview', start: s.startTime, location: s.location || '', booked: s.bookedCount || 0, capacity: s.maxBookings, open: true })),
    ...legacy.map(s => ({ id: String(s._id), kind: 'coffee_chat', title: s.title || 'Coffee chat', start: s.startTime, location: s.location || '', booked: Array.isArray(s.signups) ? s.signups.length : 0, capacity: s.capacity, open: s.isOpen !== false })),
  ];
  return items.filter(s => Number.isFinite(new Date(s.start).getTime())).sort((a, b) => +new Date(a.start) - +new Date(b.start));
}

export function memberDate(value: string | Date, withTime = true) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}), timeZone: 'America/Detroit' }).format(new Date(value));
}
