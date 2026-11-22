import { PublicPage, PageHeading } from '@/components/public-site/PublicPage';
import { publicRecruitmentLink } from '@/lib/site-content/public-recruitment';
export const dynamic = 'force-dynamic';
export default async function Splash({ searchParams }: { searchParams: Promise<{ theme?: string }> }) {
  const conference = (await searchParams).theme === 'conference';
  const announcement = conference
    ? {
        title: 'Michigan AI Business Conference',
        subtitle: 'AI Business Group at the University of Michigan',
        href: '/conference',
      }
    : await publicRecruitmentLink();
  return (
    <PublicPage standalone>
      <a href="/">
        <img className="round-logo" src="/redesign/assets/aibg-logo.png" alt="AI Business Group home" />
      </a>
      <PageHeading title={announcement.title}>{announcement.subtitle}</PageHeading>
      <div className="round-actions">
        <a className="round-pill round-primary" href={announcement.href}>
          {conference
            ? 'About the conference'
            : announcement.href === '/portal'
              ? 'Open applicant portal'
              : 'See the timeline'}
        </a>
        <a href="/">Home</a>
      </div>
      <img
        className="round-cover"
        src={
          conference
            ? '/redesign/assets/1d524ad18c315f93.webp'
            : '/redesign/assets/db012a5101d21f3a.webp'
        }
        alt={
          conference
            ? 'A panel at the Michigan AI Business Conference'
            : 'A speaker leading an AIBG workshop'
        }
      />
    </PublicPage>
  );
}
