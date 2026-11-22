import { PublicPage } from '@/components/public-site/PublicPage';
import { getDb } from '@/lib/mongodb';
import { publicRecruitmentLink } from '@/lib/site-content/public-recruitment';
import NewsletterSignup from '@/components/NewsletterSignup';

export const dynamic = 'force-dynamic';
export default async function Links() {
  const [eventsDb, recruitment] = await Promise.all([getDb('abg-website'), publicRecruitmentLink()]);
  const events = await eventsDb
    .collection('Event')
    .find(
      {
        published: { $in: [true, 1] },
        isMainEvent: { $ne: false },
        attendanceConfirmEnabled: { $in: [true, 1] },
        slug: { $type: 'string' },
      },
      { projection: { slug: 1, title: 1, eventDate: 1, location: 1 } },
    )
    .toArray();
  const upcoming = events
    .filter((e) => new Date(e.eventDate).getTime() >= Date.now())
    .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime())[0];
  const links = [
    recruitment,
    upcoming
      ? {
          href: '/events/' + encodeURIComponent(upcoming.slug),
          title: upcoming.title,
          subtitle: new Date(upcoming.eventDate).toLocaleDateString('en-US', {
            timeZone: 'America/Detroit',
          }),
        }
      : { href: '/events', title: 'Events', subtitle: 'Workshops, info sessions and the conference' },
    {
      href: '/conference',
      title: 'Michigan AI Business Conference',
      subtitle: 'Explore the conference',
    },
    { href: '/general-membership', title: 'Become a member', subtitle: 'General membership' },
    { href: '/projects', title: 'Our projects', subtitle: 'Explore our client work' },
  ];
  return (
    <PublicPage compact>
      <a href="/">
        <img className="round-logo" src="/redesign/assets/aibg-logo.png" alt="AI Business Group home" />
      </a>
      <h1 className="sr-only">AIBG links</h1>
      <p>Students building applied AI with real companies, at the University of Michigan.</p>
      {links.map((link) => (
        <a key={link.href} className="round-link" href={link.href}>
          <b>{link.title}</b>
          <small>{link.subtitle}</small>
        </a>
      ))}
      <details className="round-link">
        <summary>Newsletter</summary>
        <NewsletterSignup source="linkbio" title="Newsletter" subtitle="Updates from AIBG" />
      </details>
      <div className="round-actions">
        <a href="https://www.instagram.com/aibusinessgroup_/">Instagram</a>
        <a href="https://www.linkedin.com/company/abgumich/">LinkedIn</a>
        <a href="https://x.com/umichaibusiness">X</a>
      </div>
    </PublicPage>
  );
}
