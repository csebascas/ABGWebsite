"use client";
import { useState } from "react";
import type {
  RecruitmentEvent,
  RecruitmentSlot,
  ApplicationQuestions,
} from "@/types/recruitment";
import {
  BoardHead,
  Table,
  Tabs,
  dateET,
  useCycle,
  useRead,
} from "@/components/admin/board/Board";

const tabs = [
  "Overview",
  "Application window",
  "Timeline and events",
  "Locations",
  "Coffee chats and interviews",
  "Tracks and questions",
  "Emails",
];
export default function CycleSetup() {
  const { cycle, cycles, picker, error } = useCycle();
  const [tab, setTab] = useState(tabs[0]);
  const id = cycle?._id,
    query = id ? "?cycleId=" + encodeURIComponent(id) : "";
  const events = useRead<RecruitmentEvent[]>(
    id ? "/api/admin/recruitment/portal-events" + query : null,
  );
  const slots = useRead<RecruitmentSlot[]>(
    id ? "/api/admin/recruitment/slots" + query : null,
  );
  const questions = useRead<ApplicationQuestions[]>(
    id ? "/api/admin/recruitment/questions" + query : null,
  );
  const tracks = cycle?.settings?.tracks || [];
  const records = events.data || [],
    chats = slots.data || [],
    forms = questions.data || [];
  const locations = [
    ...new Set(
      [
        ...records.map((e) => e.location || e.venue),
        ...chats.map((s) => s.location),
      ].filter((t): t is string => !!t),
    ),
  ];
  const editBase = id
    ? "/admin/recruitment-portal/" + encodeURIComponent(id)
    : "/admin/recruitment-portal";
  const readiness = [
    {
      label: "Application window",
      detail: cycle
        ? dateET(cycle.portalOpenAt, true) +
          " – " +
          dateET(cycle.portalCloseAt, true)
        : "Choose a cycle.",
      ok: cycle
        ? new Date(cycle.portalCloseAt) > new Date(cycle.portalOpenAt)
        : false,
      tab: 1,
    },
    {
      label: "Timeline and events",
      detail:
        events.error || (events.data ? records.length + " events" : "Loading…"),
      ok: records.length > 0 && records.every((e) => e.startAt),
      tab: 2,
    },
    {
      label: "Coffee chats and interviews",
      detail:
        slots.error || (slots.data ? chats.length + " slots" : "Loading…"),
      ok: chats.some((s) => s.kind === "coffee_chat"),
      tab: 4,
    },
    {
      label: "Required questions for each track",
      detail:
        questions.error ||
        (questions.data ? forms.length + " question sets" : "Loading…"),
      ok:
        tracks.length > 0 &&
        tracks.every((t) =>
          forms.some((f) => f.track === t && f.fields.some((q) => q.required)),
        ),
      tab: 5,
    },
    {
      label: "Application confirmation email",
      detail: "Template status unavailable.",
      ok: false,
      tab: 6,
    },
  ];
  return (
    <>
      <BoardHead
        title="Cycle setup"
        sub={
          error ||
          (cycle
            ? cycle.name
            : cycles
              ? "No recruitment cycles yet."
              : "Loading cycles…")
        }
      >
        {picker}
      </BoardHead>
      <Tabs labels={tabs} active={tab} onChange={setTab} />
      <div key={tab} className="board-state">
        {tab === tabs[0] && (
          <div className="setup-grid">
            <section className="card board-panel">
              <h2>Before it can open</h2>
              <ul className="setup-checks">
                {readiness.map((r) => (
                  <li key={r.label}>
                    <span
                      className={"setup-check " + (r.ok ? "ok" : "")}
                      aria-label={r.ok ? "Ready" : "Review"}
                    >
                      {r.ok ? "✓" : "·"}
                    </span>
                    <div>
                      <b>{r.label}</b>
                      <small>{r.detail}</small>
                    </div>
                    <button
                      className="board-link"
                      onClick={() => setTab(tabs[r.tab])}
                    >
                      Review
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card board-panel">
              <h2>At a glance</h2>
              <dl className="board-facts">
                <dt>Cycle</dt>
                <dd>{cycle?.name || "—"}</dd>
                <dt>Applications open</dt>
                <dd>{dateET(cycle?.portalOpenAt, true)}</dd>
                <dt>Applications close</dt>
                <dd>{dateET(cycle?.portalCloseAt, true)}</dd>
                <dt>Events</dt>
                <dd>{events.data?.length ?? "—"}</dd>
                <dt>Slots</dt>
                <dd>{slots.data?.length ?? "—"}</dd>
              </dl>
              <a className="board-link" href="/admin/recruitment-portal">
                Manage cycles
              </a>
              <details className="legacy-recruitment-tools"><summary>Additional recruitment tools</summary>
                <a href="/admin/coffee-chats">Coffee chats</a>
                <a href="/admin/interviews">Interview registrations</a>
                <a href="/admin/recruitment-timeline">Recruitment timeline</a>
              </details>
            </section>
          </div>
        )}
        {tab === tabs[1] && (
          <section className="card board-panel">
            <h2>Application window</h2>
            <p>All times are Eastern Time.</p>
            <dl className="board-facts">
              <dt>Opens</dt>
              <dd>{dateET(cycle?.portalOpenAt, true)}</dd>
              <dt>Closes</dt>
              <dd>{dateET(cycle?.portalCloseAt, true)}</dd>
              <dt>Application deadline</dt>
              <dd>{dateET(cycle?.applicationDueAt, true)}</dd>
            </dl>
            <a className="board-action" href={editBase}>
              Edit cycle settings
            </a>
          </section>
        )}
        {tab === tabs[2] && (
          <>
            <Table
              heads={["Event", "Kind", "Starts (ET)", "Location", "RSVPs"]}
              rows={records.map((e) => ({
                key: e._id || e.title,
                cells: [
                  e.title,
                  e.eventType?.replaceAll("_", " ") || "—",
                  dateET(e.startAt, true),
                  e.location || e.venue || "—",
                  String(e.rsvpCount || 0),
                ],
              }))}
              empty={
                events.error ||
                (events.data ? "No events in this cycle." : "Loading events…")
              }
            />
            {id && (
              <a className="board-action" href={editBase + "/events"}>
                Manage cycle events
              </a>
            )}
          </>
        )}
        {tab === tabs[3] && (
          <Table
            heads={["Location", "Used by"]}
            rows={locations.map((l) => ({
              key: l,
              cells: [
                l,
                [
                  records.some((e) => (e.location || e.venue) === l)
                    ? "Events"
                    : "",
                  chats.some((s) => s.location === l) ? "Recruiting slots" : "",
                ]
                  .filter(Boolean)
                  .join(" · "),
              ],
            }))}
            empty="No locations on the current events or slots."
          />
        )}
        {tab === tabs[4] && (
          <>
            <Table
              heads={["Host", "Kind", "Starts (ET)", "Location", "Bookings"]}
              rows={chats.map((s) => ({
                key: s._id || s.startTime,
                cells: [
                  s.hostName,
                  s.kind.replaceAll("_", " "),
                  dateET(s.startTime, true),
                  s.location || "—",
                  s.bookedCount + " / " + s.maxBookings,
                ],
              }))}
              empty={
                slots.error ||
                (slots.data ? "No slots in this cycle." : "Loading slots…")
              }
            />
            {id && (
              <a className="board-action" href={editBase + "/slots"}>
                Manage hosts and slots
              </a>
            )}
          </>
        )}
        {tab === tabs[5] && (
          <>
            <Table
              heads={["Track", "Question", "Required"]}
              rows={forms.flatMap((f) =>
                f.fields.map((q) => ({
                  key: f.track + q.key,
                  cells: [f.track, q.label, q.required ? "Yes" : "No"],
                })),
              )}
              empty={
                questions.error ||
                (questions.data
                  ? "No questions for this cycle."
                  : "Loading questions…")
              }
            />
            {id && (
              <a className="board-action" href={editBase + "/questions"}>
                Manage track questions
              </a>
            )}
          </>
        )}
        {tab === tabs[6] && (
          <section className="card board-panel">
            <h2>Cycle emails</h2>
            <p>No cycle email templates are connected.</p>
            {id && (
              <a className="board-link" href={editBase + "/communications"}>
                Open recruitment communications
              </a>
            )}
          </section>
        )}
      </div>
    </>
  );
}
