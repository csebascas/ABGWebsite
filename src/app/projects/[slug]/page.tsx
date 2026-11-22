import { getDb } from '@/lib/mongodb';
import { notFound } from 'next/navigation';
import archive from '@/lib/site-content/public-archive.json';
import { PublicPage, PageHeading } from '@/components/public-site/PublicPage';
export const dynamic = 'force-dynamic';

function lines(value: unknown): string[] {
  if (Array.isArray(value))
    return value.filter((line): line is string => typeof line === 'string' && !!line.trim());
  return typeof value === 'string' ? value.split(/\r?\n/).filter(Boolean) : [];
}

export default async function ProjectCase({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();
  const archived = archive.projects.find((item) => item.slug === slug);
  const matches = archived
    ? [{ id: slug }, { slug }, { title: archived.title }]
    : [{ id: slug }, { slug }];
  const project = await db.collection('Project').findOne({ published: true, $or: matches });
  if (!project && !archived) notFound();
  const title = String(project?.title || archived?.title);
  const roster = project?.id
    ? await db.collection('ProjectTeamMember').find({ projectId: project.id }).toArray()
    : [];
  const sections = project
    ? [
        { label: 'Overview', items: lines(project.description) },
        { label: 'Project objectives', items: lines(project.objectives) },
        { label: 'The results', items: lines(project.outcomes) },
        {
          label: 'The team',
          items: roster
            .filter((member) => member.name)
            .map((member) => [member.name, member.role].filter(Boolean).join(' · ')),
        },
      ]
    : [
        { label: 'The problem', items: [archived!.problem] },
        { label: 'What we built', items: archived!.built },
        { label: 'The results', items: archived!.results },
      ];
  return (
    <PublicPage>
      <PageHeading
        label={
          <>
            <a href="/projects">Projects</a> · Case study
          </>
        }
        title={title}
      >
        {project
          ? [project.status, project.technologies].flatMap(lines).join(' · ')
          : archived!.partner + ' · ' + archived!.dates}
      </PageHeading>
      {project?.imageUrl && <img className="round-cover" src={project.imageUrl} alt="" />}
      {sections
        .filter((section) => section.items.length > 0)
        .map((section) => (
          <section className="round-case" key={section.label}>
            <h2>{section.label}</h2>
            {section.items.length === 1 ? (
              <p>{section.items[0]}</p>
            ) : (
              <ul>
                {section.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      <a className="round-pill" href="/projects/case-studies">
        All case studies
      </a>
    </PublicPage>
  );
}
