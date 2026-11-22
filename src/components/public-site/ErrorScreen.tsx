'use client';
import { ActionArrow } from './ActionArrow';
import Link from 'next/link';
import { useState } from 'react';
import { PageShapes, ReferenceScreen } from './ReferenceScreen';

const destinations = [
  ['Projects', '/projects', 'Client projects and case studies'],
  ['Events', '/events', 'Workshops, info sessions and the conference'],
  ['Stories', '/events/stories', 'Recaps and the year in review'],
  ['People', '/people', 'Executive board, project managers and committees'],
  ['Recruitment', '/recruitment', 'Timeline, tracks and how to apply'],
  ['Become a member', '/general-membership', 'General membership'],
  ['Internships', '/internships', 'Where members interned'],
  ['Conference', '/conference', 'Michigan AI Business Conference'],
  ['Member levels', '/recruitment/member-levels', 'Ways to participate'],
];
export function ErrorScreen({ reset }: { reset?: () => void }) {
  const [query, setQuery] = useState('');
  const results = query.trim()
    ? destinations.filter(([name, , description]) =>
        (name + ' ' + description).toLowerCase().includes(query.trim().toLowerCase()),
      )
    : [];
  return (
    <ReferenceScreen>
      <section className={'ph1 nf' + (reset ? ' se' : '')}>
        <PageShapes error />
        <div className="w">
          <p className="nf-code">{reset ? '500' : '404'}</p>
          <h1 className="hd h1">
            {reset ? 'Something went wrong on our end' : 'This page doesn’t exist'}
          </h1>
          <p className="sub">
            {reset
              ? 'It isn’t anything you did. Try again in a moment. If it keeps happening, tell us what you were doing.'
              : 'The link may be old, or the page moved when the site was rebuilt. Search for it, or start from one of these.'}
          </p>
          {reset ? (
            <>
              <div className="cact">
                <button type="button" className="bp" data-cursor="dark" onClick={reset}>
                  <span className="bp-l">Try again</span>
                  <ActionArrow />
                </button>
                <Link className="bs" href="/">
                  Go home
                </Link>
              </div>
              <p className="se-em">
                Email{' '}
                <a className="tl" href="mailto:ABGContact@umich.edu">
                  ABGContact@umich.edu
                </a>
              </p>
            </>
          ) : (
            <>
              <div className="nf-s" role="search">
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.6" />
                </svg>
                <label className="sr" htmlFor="site-search">
                  Search the site
                </label>
                <input
                  id="site-search"
                  type="search"
                  autoComplete="off"
                  value={query}
                  placeholder="Search projects, events, people"
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              {query.trim() &&
                (results.length ? (
                  <ul className="nf-r" aria-label="Search results">
                    {results.map(([name, link, description]) => (
                      <li key={link}>
                        <Link href={link}>
                          {name}
                          <span>{description}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="nf-none" role="status">
                    Nothing matches “{query}”. Try a page name.
                  </p>
                ))}
              <div className="nf-ln">
                {[
                  ['Home', '/'],
                  ['Projects', '/projects'],
                  ['Events', '/events'],
                ].map(([name, link]) => (
                  <Link key={link} className="bs" href={link}>
                    {name}
                  </Link>
                ))}
                <Link className="bp" data-cursor="dark" href="/recruitment">
                  <span className="bp-l">Apply</span>
                  <ActionArrow />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </ReferenceScreen>
  );
}
