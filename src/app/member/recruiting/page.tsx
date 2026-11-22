import { WorkspaceCard, EmptyState } from '@/components/workspace/WorkspaceUI';
import {
  requireMember,
  getMemberSchedule,
  memberDate,
} from '@/lib/member-workspace';
import WorkspaceTabs from '../WorkspaceTabs';

export default async function MemberRecruiting() {
  const member = await requireMember('/member/recruiting');
  const schedule = await getMemberSchedule(member.email);
  const upcoming = schedule.filter(
    (slot) => new Date(slot.start) >= new Date(),
  );
  const groups = [
    {
      title: 'My interviews',
      items: upcoming.filter(
        (slot) => slot.kind !== 'coffee_chat' && slot.booked > 0,
      ),
      empty: 'No upcoming interviews.',
    },
    {
      title: 'My coffee chats',
      items: upcoming.filter(
        (slot) => slot.kind === 'coffee_chat' && slot.booked > 0,
      ),
      empty: 'No chats booked yet.',
    },
    {
      title: 'Availability',
      items: upcoming.filter(
        (slot) => slot.open && slot.booked < slot.capacity,
      ),
      empty: 'No open slots assigned to you.',
    },
  ];
  return (
    <>
      <header className="mw-hero">
        <p className="mw-crumb">
          <a href="/member">Hub</a> / Recruiting
        </p>
        <h1>Recruiting</h1>
        <p className="mw-intro">
          Your interviews, coffee chats and open slots.
        </p>
      </header>
      <WorkspaceTabs
        title="Recruiting"
        labels={groups.map((group) => group.title)}
      >
        {groups.map((group) => (
          <WorkspaceCard key={group.title} className="mw-card" title={group.title} action={<a href="/host/slots">Manage my slots</a>}>
            {group.items.length ? (
              <ul className="mw-schedule">
                {group.items.map((slot) => (
                  <li key={slot.id}>
                    <div className="mw-date">
                      <span>
                        {new Date(slot.start).toLocaleDateString('en-US', {
                          month: 'short',
                          timeZone: 'America/Detroit',
                        })}
                      </span>
                      <b>
                        {new Date(slot.start).toLocaleDateString('en-US', {
                          day: 'numeric',
                          timeZone: 'America/Detroit',
                        })}
                      </b>
                    </div>
                    <div>
                      <b>{slot.title}</b>
                      <small>
                        {memberDate(slot.start)} ET ·{' '}
                        {slot.location || 'Location pending'}
                      </small>
                    </div>
                    <span className="mw-count">
                      {slot.booked} of {slot.capacity} booked
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>{group.empty}</EmptyState>
            )}
          </WorkspaceCard>
        ))}
      </WorkspaceTabs>
    </>
  );
}
