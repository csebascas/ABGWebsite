import { PublicPage, PageHeading } from '@/components/public-site/PublicPage';
export const metadata = { title: 'Maintenance · AIBG' };
export default function Maintenance() {
  return (
    <PublicPage compact>
      <a href="/">
        <img className="round-logo" src="/redesign/assets/aibg-logo.png" alt="AI Business Group home" />
      </a>
      <PageHeading title="We’re updating the site">Please check back soon.</PageHeading>
      <div className="round-actions">
        <a className="round-pill" href="/">
          Try again
        </a>
        <a href="mailto:ABGContact@umich.edu">ABGContact@umich.edu</a>
      </div>
    </PublicPage>
  );
}
