import { getDb } from '@/lib/mongodb';
import archive from '@/lib/site-content/public-archive.json';
import { PublicPage, PageHeading } from '@/components/public-site/PublicPage';
export const dynamic = 'force-dynamic';

export default async function CaseStudies() {
  const db = await getDb();
  const projects = await db
    .collection('Project')
    .find({ published: true }, { projection: { title: 1, id: 1, slug: 1, description: 1 } })
    .sort({ displayOrder: 1, title: 1 })
    .toArray();
  const studies = projects
    .filter((p) => p.id || p.slug)
    .map((p) => ({
      slug: String(p.id || p.slug),
      title: String(p.title),
      summary: String(p.description || ''),
    }));
  for (const item of archive.projects)
    if (!studies.some((s) => s.slug === item.slug || s.title === item.title))
      studies.push({ ...item, summary: item.partner });
  return (
    <PublicPage>
      <PageHeading title="Case studies" label={<a href="/projects">Projects</a>} />
      {studies.map((s) => (
        <a className="round-row" key={s.slug} href={'/projects/' + encodeURIComponent(s.slug)}>
          <div>
            <h2>{s.title}</h2>
            <p>{s.summary}</p>
          </div>
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </PublicPage>
  );
}
