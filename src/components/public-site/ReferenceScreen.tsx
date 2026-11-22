'use client';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { canAccessMemberDashboard } from '@/lib/roles';
import './reference-screen.css';

const explore = [
  ['Conference', '/conference'],
  ['Projects', '/projects'],
  ['Internships', '/internships'],
  ['Events', '/events'],
  ['People', '/people'],
];
const contact = ['ABGContact', 'ABGPartnerships', 'ABGRecruitment'];
const social = [
  ['Instagram', 'https://www.instagram.com/aibusinessgroup_/'],
  ['LinkedIn', 'https://www.linkedin.com/company/abgumich/'],
];

export function ReferenceScreen({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const member = !!session?.user && canAccessMemberDashboard(session.user.roles || []);
  const account = session?.user
    ? member
      ? ['Member hub', '/member']
      : ['Profile', '/profile']
    : ['Sign in', '/auth/signin'];
  const menu = useRef<HTMLDialogElement>(null);
  const nav = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    let last = window.scrollY,
      frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y < 80 || y < last) nav.current?.classList.remove('hide');
      else if (y > last + 2 && !nav.current?.contains(document.activeElement))
        nav.current?.classList.add('hide');
      nav.current?.classList.toggle('scr', y > 4);
      const height = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current)
        progress.current.style.transform = 'scaleX(' + (height > 0 ? Math.min(1, y / height) : 0) + ')';
      last = y;
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        mark.current?.classList.add('in');
        observer.disconnect();
      }
    });
    if (mark.current) {
      mark.current.classList.add('ready');
      observer.observe(mark.current);
    }
    update();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scroll);
      observer.disconnect();
    };
  }, []);
  return (
    <div className="reference-screen">
      <div className="prog" ref={progress} aria-hidden="true" />
      <header className="nav" ref={nav} onFocusCapture={() => nav.current?.classList.remove('hide')}>
        <div className="w">
          <Link className="logo" href="/" aria-label="AI Business Group home">
            <img src="/redesign/assets/aibg-logo.png" alt="AIBG" />
          </Link>
          <nav className="navr" aria-label="Primary">
            {explore.map(([name, url]) => (
              <Link key={url} className="lk" href={url}>
                {name}
              </Link>
            ))}
            <a href="mailto:ABGPartnerships@umich.edu" className="lk">
              Partner with us
            </a>
            <Link className="account-link" href={account[1]}>
              {account[0]}
            </Link>
            <button
              type="button"
              className="menub"
              aria-haspopup="dialog"
              onClick={() => menu.current?.showModal()}
            >
              Menu
            </button>
            <Link className="bn" href="/recruitment">
              Apply to AIBG
            </Link>
          </nav>
        </div>
      </header>
      <dialog
        ref={menu}
        className="msheet"
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === menu.current && event.clientX < menu.current.getBoundingClientRect().left)
            menu.current.close();
        }}
      >
        <button type="button" className="isx" autoFocus onClick={() => menu.current?.close()}>
          Close
        </button>
        <nav aria-label="Mobile navigation">
          {[account, ...explore, ['Stories', '/events/stories'], ['Recruitment', '/recruitment']].map(
            ([name, url]) => (
              <Link key={url} href={url} onClick={() => menu.current?.close()}>
                {name}
              </Link>
            ),
          )}
        </nav>
        <a className="bn" href="/recruitment">
          Apply to AIBG
        </a>
      </dialog>
      <main>{children}</main>
      <footer className="foot">
        <div className="w">
          <div className="fgrid">
            <div className="fl">
              <Link className="logo" href="/" aria-label="AI Business Group home">
                <img src="/redesign/assets/aibg-logo.png" alt="AIBG" />
              </Link>
              <p>AI Business Group at the University of Michigan.</p>
            </div>
            <div className="fc">
              <p className="lbl">Contact</p>
              {contact.map((mail) => (
                <a className="tl" key={mail} href={'mailto:' + mail + '@umich.edu'}>
                  {mail}@umich.edu
                </a>
              ))}
            </div>
            <div className="fc">
              <p className="lbl">Explore</p>
              {[...explore, ['Stories', '/events/stories'], ['Recruitment', '/recruitment']].map(
                ([name, url]) => (
                  <Link key={url} href={url}>
                    {name}
                  </Link>
                ),
              )}
            </div>
            <div className="fc">
              <p className="lbl">Get involved</p>
              {[
                ['Apply to AIBG', '/recruitment'],
                ['Become a member', '/general-membership'],
                ['Applicant portal', '/portal'],
                ...social,
              ].map(([name, url]) => (
                <a key={url} href={url}>
                  {name}
                </a>
              ))}
            </div>
          </div>
          <p className="mark hd" aria-label="AI Business Group" ref={mark}>
            {Array.from('AI Business Group').map((char, i) => (
              <span key={i} className="lt" aria-hidden="true">
                <span style={{ transitionDelay: i * 30 + 'ms' }}>{char === ' ' ? '\u00a0' : char}</span>
              </span>
            ))}
          </p>
          <p className="fine">
            Est. 2025 · Ann Arbor, Michigan ·{' '}
            <Link className="tl" href="/privacy">
              Privacy
            </Link>{' '}
            ·{' '}
            <Link className="tl" href="/terms">
              Terms
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}

export function PageShapes({ error = false }: { error?: boolean }) {
  return (
    <div className={'page-shapes' + (error ? ' error-shapes' : '')} aria-hidden="true">
      <svg className="orbits" width="110" height="110" viewBox="0 0 110 110">
        <circle pathLength="1" cx="55" cy="55" r="54" />
        <circle pathLength="1" cx="55" cy="55" r="37.4" />
      </svg>
      <svg className="triangle" width="46" height="46" viewBox="0 0 46 46">
        <path pathLength="1" d="M23 1 45 40 1 40Z" />
      </svg>
    </div>
  );
}
