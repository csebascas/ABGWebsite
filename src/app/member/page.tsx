import { WorkspaceCard, WorkspaceChip, EmptyState } from '@/components/workspace/WorkspaceUI';
import { getDb } from '@/lib/mongodb';
import { getRoleDisplayName } from '@/lib/roles';
import { getActiveCycle, getEventsByCycle } from '@/lib/recruitment/db';
import {
  getMemberProjects,
  getMemberProfile,
  getMemberSchedule,
  memberDate,
  requireMember,
} from '@/lib/member-workspace';

export default async function MemberHub() {
  const member = await requireMember('/member');
  const db = await getDb();
  const [teams, profile, schedule, cycle, attendance] = await Promise.all([
    getMemberProjects(member.email),
    getMemberProfile(member.email),
    getMemberSchedule(member.email),
    getActiveCycle(),
    db
      .collection('meeting_attendance')
      .countDocuments({ userEmail: member.email }),
  ]);
  const now = new Date();
  const upcoming = cycle?._id
    ? (await getEventsByCycle(cycle._id))
        .filter((e) => new Date(e.startAt) >= now)
        .sort((a, b) => +new Date(a.startAt) - +new Date(b.startAt))
        .slice(0, 4)
    : [];
  const upcomingSlots = schedule.filter((s) => new Date(s.start) >= now);
  const profileFields = [
    profile.user?.profile?.major,
    profile.user?.profile?.school,
    profile.user?.profile?.graduationYear,
  ];
  const complete = profileFields.filter(Boolean).length;
  const hour = Number(
    now.toLocaleString('en-US', {
      hour: '2-digit',
      hourCycle: 'h23',
      timeZone: 'America/Detroit',
    }),
  );
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const tasks = upcomingSlots.filter((slot) => slot.booked > 0).slice(0, 3);
  return (
    <>
      <header className="mw-hero">
        <p className="mw-kicker">
          {now.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            timeZone: 'America/Detroit',
          })}
        </p>
        <h1>
          {greeting}, {member.name.split(' ')[0]}.
        </h1>
        <div className="mw-roles" aria-label="Your roles">
          {member.roles.map((role) => (
            <WorkspaceChip key={role}>
              {getRoleDisplayName(role)}
            </WorkspaceChip>
          ))}
        </div>
      </header>
      <div className="mw-grid">
        {complete < profileFields.length && (
          <section className="mw-card mw-wide">
            <p className="mw-card-label">Welcome to AIBG</p>
            <div className="mw-card-head">
              <h2>Get set up</h2>
              <span className="mw-count">
                {complete} of {profileFields.length} done
              </span>
            </div>
            <ul className="mw-setup">
              {['School', 'Major', 'Graduation year'].map((label, i) => {
                const done = Boolean(
                  [
                    profile.user?.profile?.school,
                    profile.user?.profile?.major,
                    profile.user?.profile?.graduationYear,
                  ][i],
                );
                return (
                  <li key={label}>
                    <span
                      className={done ? 'mw-step done' : 'mw-step'}
                      aria-label={done ? 'Complete' : 'Incomplete'}
                    >
                      {done ? '✓' : i + 1}
                    </span>
                    <strong>{label}</strong>
                  </li>
                );
              })}
            </ul>
            <a className="mw-btn" href="/profile">
              Finish profile
            </a>
          </section>
        )}
        <WorkspaceCard className="mw-card mw-wide" title="My teams" action={<a href="/projects">Browse projects</a>}>
          {teams.length ? (
            <ul className="mw-team-list">
              {teams.map((team) => (
                <li key={team._id.toString()}>
                  <a
                    href={
                      '/member/teams/' +
                      encodeURIComponent(team.id || team._id.toString())
                    }
                  >
                    <small>Project team</small>
                    <b>{team.title}</b>
                    <span>
                      {String(team.status || '')
                        .replace(/_/g, ' ')
                        .toLowerCase()}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No project teams are linked to your profile.</EmptyState>
          )}
        </WorkspaceCard>
        <section className="mw-card mw-wide">
          <div className="mw-card-head">
            <h2>My tasks</h2>
            <span className="mw-count">
              {tasks.length + Number(complete < profileFields.length)}
            </span>
          </div>
          <ul className="mw-tasks">
            {complete < profileFields.length && (
              <li>
                <a href="/profile">Complete academic details</a>
                <small>Your member profile</small>
              </li>
            )}
            {tasks.map((slot) => (
              <li key={slot.id}>
                <a href="/member/recruiting">Host {slot.title}</a>
                <small>{memberDate(slot.start)} ET</small>
              </li>
            ))}
          </ul>
          {complete === profileFields.length && !tasks.length && (
            <p>You’re caught up.</p>
          )}
        </section>
        <section className="mw-card">
          <div className="mw-card-head">
            <h2>My recruiting schedule</h2>
            <a href="/member/recruiting">View schedule</a>
          </div>
          {upcomingSlots.length ? (
            <ul>
              {upcomingSlots.slice(0, 3).map((s) => (
                <li key={s.id}>
                  <b>{s.title}</b>
                  <small>
                    {memberDate(s.start)} ET ·{' '}
                    {s.location || 'Location pending'}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p>No upcoming interviews or coffee chats assigned to you.</p>
          )}
        </section>
        <section className="mw-card">
          <div className="mw-card-head">
            <h2>Coming up</h2>
            <a href="/events">All events</a>
          </div>
          {upcoming.length ? (
            <ul className="mw-schedule">
              {upcoming.map((e) => (
                <li key={e._id}>
                  <div className="mw-date" aria-hidden="true">
                    <span>
                      {new Date(e.startAt).toLocaleDateString('en-US', {
                        month: 'short',
                        timeZone: 'America/Detroit',
                      })}
                    </span>
                    <b>
                      {new Date(e.startAt).toLocaleDateString('en-US', {
                        day: 'numeric',
                        timeZone: 'America/Detroit',
                      })}
                    </b>
                  </div>
                  <div>
                    <b>{e.title}</b>
                    <small>
                      {memberDate(e.startAt)} ET ·{' '}
                      {e.location || e.venue || 'Location pending'}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>No upcoming recruitment events.</p>
          )}
        </section>
        <section className="mw-card">
          <h2>Attendance</h2>
          <p>
            {attendance} recorded meeting{' '}
            {attendance === 1 ? 'check-in' : 'check-ins'}.
          </p>
        </section>
        <section className="mw-card">
          <div className="mw-card-head">
            <h2>Your profile</h2>
            <a href="/profile">Edit profile</a>
          </div>
          <p>
            {complete} of {profileFields.length} academic details complete.
          </p>
        </section>
        <section className="mw-card">
          <h2>Member resources</h2>
          <ul>
            <li>
              <a href="https://github.com/AIBuissnessGroup">
                GitHub organization
              </a>
            </li>
            <li>
              <a href="https://join.slack.com">Slack</a>
            </li>
            <li>
              <a href="https://drive.google.com">Google Drive</a>
            </li>
          </ul>
        </section>
        {member.roles.includes('ADMIN') && (
          <section className="mw-card">
            <h2>Administration</h2>
            <a href="/admin">Open admin workspace</a>
          </section>
        )}
      </div>
    </>
  );
}
