import { WorkspaceCard, StatusDot, EmptyState } from '@/components/workspace/WorkspaceUI';
import { getTeamSpace, requireMember } from '@/lib/member-workspace';
import WorkspaceTabs from '../../WorkspaceTabs';

export default async function TeamSpace({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = await requireMember(
    '/member/teams/' + encodeURIComponent(slug),
  );
  const { project, roster } = await getTeamSpace(member.email, slug);
  const people = roster.length ? (
    <ul className="mw-people">
      {roster.map((person) => (
        <li key={person._id.toString()}>
          <span className="mw-avatar" aria-hidden="true">
            {String(person.name || '')
              .split(/\s+/)
              .map((part) => part[0])
              .slice(0, 2)
              .join('')}
          </span>
          <span>
            <b>{person.name}</b>
            <small>{person.role}</small>
          </span>
        </li>
      ))}
    </ul>
  ) : (
    <EmptyState>No published roster entries.</EmptyState>
  );
  return (
    <>
      <header className="mw-hero">
        <p className="mw-crumb">
          <a href="/member">Hub</a> / Project team
        </p>
        <h1>{project.title}</h1>
        {project.status && (
          <p className="mw-intro">
            <StatusDot label={String(project.status).replace(/_/g, ' ').toLowerCase()} />
          </p>
        )}
      </header>
      <WorkspaceTabs labels={['Overview', 'People']} title="Team space">
        <div className="mw-team-grid">
          <section className="mw-card">
            <h2 className="mw-card-label">Goal</h2>
            <p className="mw-goal">
              {project.objectives ||
                project.description ||
                'No description yet.'}
            </p>
            {project.objectives && project.description && (
              <p>{project.description}</p>
            )}
          </section>
          <section className="mw-card">
            <h2 className="mw-card-label">People</h2>
            {people}
          </section>
        </div>
        <WorkspaceCard className="mw-card" title="People" action={<a href="/profile">Edit your profile</a>}>{people}</WorkspaceCard>
      </WorkspaceTabs>
    </>
  );
}
