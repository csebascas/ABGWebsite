'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BoardHead, MetricGrid } from './Board';

type Activity = { text: string; when: string };
type Need = { label: string; href: string; count?: number };
type Props = {
  greeting: string;
  allowSample: boolean;
  members: number;
  needs: Need[];
  activity: Activity[];
};

// These figures and events come from the Admin overview in the design export.
const sampleCounts = [8, 9, 5, 3, 1, 1, 2, 1];
const sampleActivity = [
  { text: 'Taylor K. moved Applicant 022 to Round 1', when: '2h ago' },
  { text: 'Casey B. published the Hero', when: '5h ago' },
  { text: 'Morgan D. scheduled the newsletter', when: 'Yesterday' },
  { text: 'Casey B. approved 2 dues payments', when: 'Yesterday' },
  { text: 'Taylor K. opened check-in for all-hands', when: 'Tue' },
];

export function Overview({ greeting, allowSample, members, needs, activity }: Props) {
  const [sample, setSample] = useState(allowSample);
  const events = sample ? sampleActivity : activity;
  return (
    <>
      <BoardHead title={greeting} sub="What needs you today, for Administrator.">
        {allowSample && (
          <label className="overview-data">
            Overview data
            <select value={sample ? 'sample' : 'live'} onChange={e => setSample(e.target.value === 'sample')}>
              <option value="sample">Design sample</option>
              <option value="live">Local database</option>
            </select>
          </label>
        )}
      </BoardHead>
      <MetricGrid metrics={[
        { label: 'Members', value: sample ? 212 : members },
        { label: 'Dues paid this semester', value: sample ? 188 : '—' },
        { label: 'All-hands check-in rate', value: sample ? '78%' : '—' },
      ]} />
      <div className="ov">
        <section className="card">
          <h2>Needs you</h2>
          <ul className="nyl">{needs.map((row, i) => (
            <li key={row.label}>
              <Link href={row.href}>
                <span><b>{sample ? sampleCounts[i] : (row.count ?? '—')}</b>{row.label}</span>
                <small>Open →</small>
              </Link>
            </li>
          ))}</ul>
        </section>
        <section className="card">
          <h2>Recent activity</h2>
          {events.length ? (
            <ul className="aud">{events.map((event, i) => (
              <li key={i}><span>{event.text}</span><small>{event.when}</small></li>
            ))}</ul>
          ) : <p className="muted-row">No activity recorded yet.</p>}
          {!sample && activity.length > 0 && <Link className="overview-audit" href="/admin/audit">View audit log</Link>}
        </section>
      </div>
      {!sample && <p className="overview-note">A dash means the website doesn’t track that figure yet.</p>}
    </>
  );
}
