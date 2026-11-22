'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ReferenceScreen, PageShapes } from './ReferenceScreen';

export type PolicySection = { id: string; title: string; content: ReactNode };

export default function PolicyScreen({
  kind,
  sections,
}: {
  kind: 'privacy' | 'terms';
  sections: PolicySection[];
}) {
  const [active, setActive] = useState(sections[0]?.id);
  const content = useRef<HTMLElement>(null);
  useEffect(() => {
    const nodes = Array.from(content.current?.querySelectorAll<HTMLElement>('section[id]') || []);
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.max(100, window.innerHeight * 0.3);
      const current = nodes.filter((el) => el.getBoundingClientRect().top <= y).at(-1) || nodes[0];
      if (current) setActive(current.id);
    };
    const scroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
    };
  }, [sections]);
  return (
    <ReferenceScreen>
      <div className="ph1 lg-h">
        <PageShapes />
        <div className="w">
          <p className="lbl">AI Business Group at the University of Michigan</p>
          <nav className="lg-tabs" aria-label="Policies">
            {(['privacy', 'terms'] as const).map((page) => (
              <Link key={page} href={'/' + page} aria-current={kind === page ? 'page' : undefined}>
                {page === 'privacy' ? 'Privacy' : 'Terms'}
              </Link>
            ))}
          </nav>
          <div className="lg-g">
            <nav className="lg-toc" aria-label="On this page">
              <p>On this page</p>
              <ol>
                {sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={'#' + s.id}
                      aria-current={active === s.id ? 'location' : undefined}
                      onClick={(event) => {
                        const section = document.getElementById(s.id);
                        if (
                          section &&
                          !event.metaKey &&
                          !event.ctrlKey &&
                          !event.shiftKey &&
                          !event.altKey
                        ) {
                          event.preventDefault();
                          history.pushState(null, '', '#' + s.id);
                          section.scrollIntoView({
                            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                              ? 'instant'
                              : 'smooth',
                          });
                          section.focus({ preventScroll: true });
                        }
                      }}
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <article ref={content} className="lg-b">
              <h1 className="hd h1">{kind === 'privacy' ? 'Privacy' : 'Terms'}</h1>
              <p className="lg-up">Last updated August 2025</p>
              {sections.map((s) => (
                <section key={s.id} id={s.id} tabIndex={-1}>
                  <h2 className="hd">{s.title}</h2>
                  {s.content}
                </section>
              ))}
            </article>
          </div>
        </div>
      </div>
    </ReferenceScreen>
  );
}
