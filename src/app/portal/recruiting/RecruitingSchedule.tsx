'use client';

import { useState, useEffect } from 'react';
import WorkspaceSheet from '@/components/workspace/WorkspaceSheet';
import './recruiting-visual.css';
import { getTrackLabel } from '@/lib/tracks';
import type {
  RecruitmentSlot,
  SlotBooking,
  PortalDashboard,
  SlotKind,
} from '@/types/recruitment';

const SLOT_KIND_INFO: Record<
  SlotKind,
  { label: string; color: string; description: string }
> = {
  coffee_chat: {
    label: 'Coffee Chat',
    color: 'bg-amber-100 text-amber-800',
    description: 'A casual conversation to learn more about ABG',
  },
  interview_round1: {
    label: 'Interview Round 1',
    color: 'bg-blue-100 text-blue-800',
    description: 'First round interview',
  },
  interview_round2: {
    label: 'Interview Round 2',
    color: 'bg-purple-100 text-purple-800',
    description: 'Final round interview',
  },
};

// Generate Google Calendar link to add event manually (fallback if no auto-created event)
const generateGCalLink = (booking: SlotBooking): string => {
  if (!booking.slotDetails) return '#';

  const {
    startTime,
    durationMinutes,
    hostName,
    hostEmail,
    location,
    meetingUrl,
  } = booking.slotDetails;
  const kindInfo = SLOT_KIND_INFO[booking.slotKind];

  const start = new Date(startTime);
  const end = new Date(start.getTime() + (durationMinutes || 30) * 60000);

  // Format dates for Google Calendar (YYYYMMDDTHHmmssZ)
  const formatGCalDate = (date: Date) => {
    return date
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
  };

  const title = encodeURIComponent(
    `ABG ${kindInfo?.label || booking.slotKind} with ${hostName}`,
  );
  const details = encodeURIComponent(
    `${kindInfo?.label || booking.slotKind} with ${hostName}\n\n` +
      `Host: ${hostName}${hostEmail ? ` (${hostEmail})` : ''}\n` +
      (meetingUrl ? `\nJoin: ${meetingUrl}` : ''),
  );
  const locationStr = encodeURIComponent(location || meetingUrl || 'TBD');

  // Add both applicant and host as guests
  const guests: string[] = [];
  if (booking.applicantEmail) guests.push(booking.applicantEmail);
  if (hostEmail) guests.push(hostEmail);
  const guestsParam =
    guests.length > 0 ? `&add=${encodeURIComponent(guests.join(','))}` : '';

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${formatGCalDate(start)}/${formatGCalDate(end)}&details=${details}&location=${locationStr}${guestsParam}`;
};

interface SlotWithDetails extends RecruitmentSlot {
  isBooked?: boolean;
}

const sections = [
  { id: 'chat', label: 'Coffee chats' },
  { id: 'iv', label: 'Interview' },
  { id: 'mine', label: 'My recruitment events' },
];

export default function PortalSchedulePage() {
  const [feedback, setFeedback] = useState<{text: string; error?: boolean} | null>(null);
  const [loadError, setLoadError] = useState('');
  const [section, setSection] = useState('Coffee chats');
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<PortalDashboard | null>(null);
  const [availableSlots, setAvailableSlots] = useState<SlotWithDetails[]>([]);
  const [myBookings, setMyBookings] = useState<SlotBooking[]>([]);
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);

  const [formatFilter, setFormatFilter] = useState('');
  const [trackFilter, setTrackFilter] = useState('');
  const [ivDay, setIvDay] = useState('');
  const [ivSelected, setIvSelected] = useState('');
  const [confirmSlot, setConfirmSlot] = useState<RecruitmentSlot | null>(null);
  useEffect(() => {
    function syncTab() {
      const tab = sections.find(
        (item) => '#' + item.id === window.location.hash,
      );
      setSection((tab || sections[0]).label);
    }
    syncTab();
    window.addEventListener('hashchange', syncTab);
    return () => window.removeEventListener('hashchange', syncTab);
  }, []);
  // Coffee chat filters
  const [nameFilter, setNameFilter] = useState('');
  const [dayFilter, setDayFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await fetch('/api/portal/dashboard', {cache: 'no-store'});
      if (!res.ok) {
        const details = await res.json().catch(() => ({}));
        throw new Error(details.error || 'Your schedule could not be loaded.');
      }
      setLoadError('');
      const data: PortalDashboard = await res.json();
      setDashboard(data);
      setAvailableSlots(data.availableSlots || []);
      setMyBookings(data.myBookings || []);
    } catch (error) {
      console.error('Error loading schedule:', error);
      setLoadError(error instanceof Error ? error.message : 'Your schedule could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (slotId: string) => {
    if (!dashboard?.activeCycle) return;

    try {
      setBookingLoading(slotId);
      setFeedback(null);
      const res = await fetch('/api/portal/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cycleId: dashboard.activeCycle._id,
          slotId,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to book');
      }

      const result = await res.json();

      setFeedback({text: result.calendarEvent?.created
        ? 'Booking confirmed. A calendar invite was sent to you and your host.'
        : 'Booking confirmed. You can add it to your calendar below.'});
      await loadData();
    } catch (error) {
      setFeedback({error: true, text: error instanceof Error ? error.message : 'Unable to confirm your booking.'});
      await loadData();
    } finally {
      setBookingLoading(null);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (
      !confirm(
        'Cancel this booking? This will also cancel the calendar invite.',
      )
    )
      return;

    try {
      setBookingLoading(bookingId);
      setFeedback(null);
      const res = await fetch(`/api/portal/booking?bookingId=${bookingId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to cancel');
      }

      setFeedback({text: 'Booking cancelled. You can choose another time.'});
      await loadData();
    } catch (error) {
      console.error('Cancel error:', error);
      setFeedback({error: true, text: error instanceof Error ? error.message : 'Failed to cancel'});
      await loadData();
    } finally {
      setBookingLoading(null);
    }
  };

  const allCoffee = availableSlots.filter(
    (slot) => slot.kind === 'coffee_chat',
  );
  const mappedTab =
    sections.find((item) => item.label === section) || sections[0];
  const bookings = myBookings.filter((b) => b.status !== 'cancelled');
  const confirmedChat = bookings.find((b) => b.slotKind === 'coffee_chat' && b.status === 'confirmed');
  const rsvps = dashboard?.myRsvps || [];
  const time = (value: string) =>
    new Date(value).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'America/Detroit',
    });
  const day = (value: string) =>
    new Date(value).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      timeZone: 'America/Detroit',
    });
  const format = (slot: RecruitmentSlot) =>
    slot.meetingUrl ? 'Online' : slot.location ? 'In person' : '';
  const track = (slot: RecruitmentSlot) => slot.forTrack || slot.track;
  const stage = dashboard?.application?.stage;
  const eligible = stage === 'interview_round1' || stage === 'interview_round2';
  const interviews = availableSlots
    .filter((s) => s.kind === stage)
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
  const interviewDays = [...new Set(interviews.map((s) => day(s.startTime)))];
  const activeDay = interviewDays.includes(ivDay) ? ivDay : interviewDays[0];
  const selected = interviews.find(
    (s) => s._id === ivSelected && day(s.startTime) === activeDay,
  );
  const chats = allCoffee
    .filter(
      (slot) =>
        (!nameFilter || slot.hostName === nameFilter) &&
        (!dayFilter || day(slot.startTime) === dayFilter) &&
        (!locationFilter || slot.location === locationFilter) &&
        (!trackFilter || track(slot) === trackFilter) &&
        (!formatFilter || format(slot) === formatFilter),
    )
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
  function choices(
    title: string,
    values: string[],
    value: string,
    update: (v: string) => void,
  ) {
    return (
      <div className="bk-fg">
        <span>{title}</span>
        <div className="bk-pills" role="group" aria-label={title}>
          {['', ...values].map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={value === key}
              onClick={() => update(key)}
            >
              {key
                ? title === 'Track'
                  ? getTrackLabel(key as RecruitmentSlot['track'] & string)
                  : key
                : 'All'}
            </button>
          ))}
        </div>
      </div>
    );
  }
  function bookingCard(b: SlotBooking) {
    const info = b.slotDetails;
    return (
      <article key={b._id} className="bk-mine-card">
        <div>
          <small>
            {b.status === 'confirmed' ? 'Booked' : b.status.replace(/_/g, ' ')}
          </small>
          <h3>
            {SLOT_KIND_INFO[b.slotKind]?.label || b.slotKind}
            {info?.hostName ? ' with ' + info.hostName : ''}
          </h3>
          {info && (
            <p>
              {day(info.startTime)} · {time(info.startTime)} ET ·{' '}
              {info.durationMinutes} minutes
              {info.location ? ' · ' + info.location : ''}
            </p>
          )}
          {info?.meetingUrl && (
            <a href={info.meetingUrl} target="_blank" rel="noopener noreferrer">
              Meeting link
            </a>
          )}
        </div>
        {info &&
          b.status === 'confirmed' &&
          Date.parse(info.startTime) > Date.now() && (
            <div className="bk-acts">
              <a
                href={b.calendarEventLink || generateGCalLink(b)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Add to calendar
              </a>
              <button
                type="button"
                disabled={!!bookingLoading}
                onClick={() => handleCancelBooking(b._id!)}
              >
                Cancel booking
              </button>
            </div>
          )}
      </article>
    );
  }
  function switchTab(label: string, id: string) {
    setSection(label);
    window.history.replaceState(null, '', '#' + id);
  }
  return (
    <section className="recruit-ui" aria-labelledby="bk-title">
      <header className="bk-head">
        <p className="bk-k">
          {dashboard?.activeCycle?.name
            ? dashboard.activeCycle.name + ' · '
            : ''}
          Project team recruitment
        </p>
        <h1 id="bk-title">Recruiting events</h1>
        <p className="bk-s">
          Book a coffee chat, book your interview when you’re invited, and see
          everything you’ve signed up for.
        </p>
      </header>
      {feedback && <p className="bk-note" role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
      {loadError && <p className="bk-note" role="alert">{loadError}. <button type="button" onClick={() => void loadData()}>Reload schedule</button></p>}
      {loading ? (
        <p className="bk-note" role="status">
          Loading your schedule…
        </p>
      ) : loadError ? null : !dashboard?.activeCycle ? (
        <p className="bk-note">
          Scheduling will be available when recruitment opens.
        </p>
      ) : (
        <>
          <nav className="bk-tabs" aria-label="Recruiting events">
            {sections.map((item) => (
              <a
                key={item.id}
                href={'#' + item.id}
                aria-current={item.id === mappedTab.id ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  switchTab(item.label, item.id);
                }}
              >
                {item.label}
                {item.id === 'mine' && <b>{bookings.length + rsvps.length}</b>}
              </a>
            ))}
          </nav>
          <div className="bk-p" key={mappedTab.id}>
            {mappedTab.id === 'chat' && (
              <>
                <p className="bk-note">
                  Coffee chats are optional. Meet a member or board officer and
                  ask about the organization. Choose one chat per cycle. All times are Eastern.
                </p>
                {confirmedChat && bookingCard(confirmedChat)}
                {!confirmedChat && <>
                {!!allCoffee.length && (
                  <>
                    <div className="bk-fl">
                      {choices(
                        'Track',
                        [
                          ...new Set(
                            allCoffee
                              .map(track)
                              .filter((t): t is NonNullable<typeof t> => !!t),
                          ),
                        ],
                        trackFilter,
                        setTrackFilter,
                      )}
                      {choices(
                        'Format',
                        [...new Set(allCoffee.map(format).filter(Boolean))],
                        formatFilter,
                        setFormatFilter,
                      )}
                    </div>
                    <details className="bk-more">
                      <summary>Filter by host, day or location</summary>
                      <div>
                        {[
                          {
                            label: 'Host',
                            value: nameFilter,
                            set: setNameFilter,
                            values: allCoffee.map((s) => s.hostName),
                          },
                          {
                            label: 'Day',
                            value: dayFilter,
                            set: setDayFilter,
                            values: allCoffee.map((s) => day(s.startTime)),
                          },
                          {
                            label: 'Location',
                            value: locationFilter,
                            set: setLocationFilter,
                            values: allCoffee
                              .map((s) => s.location || '')
                              .filter(Boolean),
                          },
                        ].map((f) => (
                          <label key={f.label}>
                            {f.label}
                            <select
                              value={f.value}
                              onChange={(e) => f.set(e.target.value)}
                            >
                              <option value="">All</option>
                              {[...new Set(f.values)].map((v) => (
                                <option key={v}>{v}</option>
                              ))}
                            </select>
                          </label>
                        ))}
                      </div>
                    </details>
                  </>
                )}
                {[...new Set(chats.map((slot) => day(slot.startTime)))].map(
                  (date) => (
                    <section className="bk-day" key={date}>
                      <h3>{date}</h3>
                      <ul className="bk-sl">
                        {chats
                          .filter((s) => day(s.startTime) === date)
                          .map((s) => (
                            <li className="bk-c" key={s._id}>
                              <strong className="tm">
                                {time(s.startTime)}
                              </strong>
                              <div className="who">
                                <i aria-hidden="true">
                                  {s.hostName
                                    .split(/\s+/)
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join('')}
                                </i>
                                <div>
                                  <b>{s.hostName}</b>
                                  <small>
                                    {s.durationMinutes} minutes
                                    {track(s)
                                      ? ' · ' + getTrackLabel(track(s)!)
                                      : ''}
                                  </small>
                                </div>
                              </div>
                              <span>
                                {s.location || format(s) || 'Location pending'}
                              </span>
                              <button
                                type="button"
                                className="bk-go"
                                disabled={
                                  !!bookingLoading ||
                                  s.bookedCount >= s.maxBookings ||
                                  Date.parse(s.startTime) <= Date.now() ||
                                  bookings.some(
                                    (b) =>
                                      b.slotKind === s.kind &&
                                      b.status === 'confirmed',
                                  )
                                }
                                onClick={() => setConfirmSlot(s)}
                              >
                                {bookingLoading === s._id
                                  ? 'Booking…'
                                  : 'Book coffee chat'}
                              </button>
                            </li>
                          ))}
                      </ul>
                    </section>
                  ),
                )}
                {!chats.length && (
                  <p className="bk-empty">{allCoffee.length ? 'No coffee chats match these filters.' : 'No coffee chat times are available.'}</p>
                )}
                </>}
              </>
            )}
            {mappedTab.id === 'iv' && (
              <>
                <p className="bk-note">
                  {eligible
                    ? 'You’re invited to a ' +
                      (stage === 'interview_round1' ? 'Round 1' : 'Round 2') +
                      ' interview. Choose a time below. Times are Eastern.'
                    : 'Interviews are by invitation. Eligible interview times will appear here when you advance.'}
                </p>
                {bookings
                  .filter(
                    (b) =>
                      b.slotKind !== 'coffee_chat' && b.status === 'confirmed',
                  )
                  .map(bookingCard)}
                {eligible && (
                  <>
                    {interviews.length ? (
                      <>
                        <div
                          className="bk-ivd"
                          role="group"
                          aria-label="Interview date"
                        >
                          {interviewDays.map((d) => (
                            <button
                              type="button"
                              key={d}
                              aria-pressed={d === activeDay}
                              onClick={() => {
                                setIvDay(d);
                                setIvSelected('');
                              }}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                        <div
                          className="bk-ivt"
                          role="group"
                          aria-label="Interview time"
                        >
                          {interviews
                            .filter((s) => day(s.startTime) === activeDay)
                            .map((s) => (
                              <button
                                key={s._id}
                                type="button"
                                aria-pressed={s._id === selected?._id}
                                disabled={
                                  s.bookedCount >= s.maxBookings ||
                                  Date.parse(s.startTime) <= Date.now()
                                }
                                onClick={() => setIvSelected(s._id!)}
                              >
                                {time(s.startTime)} · {s.hostName}
                              </button>
                            ))}
                        </div>
                        {selected && (
                          <div className="bk-confirm">
                            <p>
                              <b>
                                {day(selected.startTime)} ·{' '}
                                {time(selected.startTime)} ET
                              </b>
                              <br />
                              {[
                                selected.hostName,
                                selected.location,
                                selected.durationMinutes + ' minutes',
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                            <button
                              type="button"
                              className="bk-go"
                              disabled={
                                !!bookingLoading ||
                                bookings.some(
                                  (b) =>
                                    b.slotKind === stage &&
                                    b.status === 'confirmed',
                                )
                              }
                              onClick={() => setConfirmSlot(selected)}
                            >
                              {bookingLoading ? 'Booking…' : 'Book interview'}
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="bk-empty">
                        No open interview times are available.
                      </p>
                    )}
                  </>
                )}
              </>
            )}
            {mappedTab.id === 'mine' && (
              <>
                {bookings.map(bookingCard)}
                {rsvps.map((r) => {
                  const event = dashboard.upcomingEvents?.find(
                    (e) => e._id === r.eventId,
                  );
                  return (
                    <article className="bk-mine-card" key={r._id || r.eventId}>
                      <div>
                        <small>Event RSVP</small>
                        <h3>
                          {event?.title || r.eventTitle || 'Recruitment event'}
                        </h3>
                        {event && (
                          <p>
                            {day(String(event.startAt))} ·{' '}
                            {time(String(event.startAt))} ET ·{' '}
                            {event.location || event.venue}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
                {!bookings.length && !rsvps.length && (
                  <p className="bk-note">
                    Nothing booked yet. Browse <a href="/events">events</a> or
                    choose a coffee chat.
                  </p>
                )}
              </>
            )}
          </div>
        </>
      )}
      {mappedTab.id === 'chat' && <p className="bk-more"><a href="/recruitment/coffee-chats/previous">Earlier coffee chat bookings</a></p>}
      {confirmSlot && <WorkspaceSheet title={confirmSlot.kind === 'coffee_chat' ? 'Book this coffee chat?' : 'Book this interview?'}
        onDismiss={() => setConfirmSlot(null)} footer={<>
          <button type="button" onClick={() => setConfirmSlot(null)}>Back</button>
          <button type="button" className="ws-sheet-primary" onClick={() => {
            setConfirmSlot(null);
            void handleBook(confirmSlot._id!);
          }}>Confirm booking</button>
        </>}>
            <dl>
              {[
                ['With', confirmSlot.hostName],
                ['Length', confirmSlot.durationMinutes + ' minutes'],
                [
                  'When',
                  day(confirmSlot.startTime) +
                    ' · ' +
                    time(confirmSlot.startTime) +
                    ' ET',
                ],
                [
                  'Location',
                  confirmSlot.location ||
                    format(confirmSlot) ||
                    'Location pending',
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
      </WorkspaceSheet>}
    </section>
  );
}
