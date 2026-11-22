import { getActiveTeamMembers } from '@/lib/site-content/team';
import { PageHeading, PublicPage } from '@/components/public-site/PublicPage';
import People from '@/components/public-site/People';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'People · AIBG' };

export default async function PeoplePage() {
  const members = await getActiveTeamMembers();
  const people = members.map((m) => ({
    id: String(m.id || m._id),
    name: m.name,
    role: m.role,
    photo: m.imageUrl || undefined,
    linkedIn: m.linkedIn || undefined,
    bio: m.bio || undefined,
    major: m.major || undefined,
    year: m.year,
    project: m.project || undefined,
    group: /project manager/i.test(m.role)
      ? 'Project managers'
      : /committee/i.test(m.role)
        ? 'Committees'
        : m.memberType === 'analyst'
          ? 'Project team'
          : 'Executive board',
  }));
  return (
    <PublicPage>
      <PageHeading title="People">
        Meet the executive board, project teams and committees that keep the club going.
      </PageHeading>
      <People people={people} />
    </PublicPage>
  );
}
