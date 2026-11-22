import { notFound } from 'next/navigation';
import { getDb } from '@/lib/mongodb';
import archive from '@/lib/site-content/public-archive.json';
import { PublicPage, PageHeading } from '@/components/public-site/PublicPage';
import PostDetailClient from '@/components/newsroom/PostDetailClient';

export const dynamic = 'force-dynamic';

export default async function Story({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();
  const post = await db
    .collection('NewsroomPost')
    .findOne(
      { slug, status: 'published' },
      {
        projection: {
          _id: 0,
          slug: 1,
          title: 1,
          description: 1,
          author: 1,
          body: 1,
          createdAt: 1,
          updatedAt: 1,
          datePublished: 1,
          featured: 1,
          type: 1,
          tags: 1,
          thumbnail: 1,
          mediaEmbedLink: 1,
        },
      },
    );
  if (post)
    return (
      <PublicPage>
        <a href="/events/stories">← All stories</a>
        <PostDetailClient post={JSON.parse(JSON.stringify(post))} />
      </PublicPage>
    );
  const story = archive.stories.find((story) => story.slug === slug);
  if (!story) notFound();
  return (
    <PublicPage>
      <PageHeading
        label={
          <>
            <a href="/events/stories">Stories</a> · {story.category}
          </>
        }
        title={story.title}
      >
        {story.summary}
      </PageHeading>
      <p className="round-meta">{story.date}</p>
      <img className="round-cover" src={story.image} alt={story.alt} />
      <article className="round-article">
        {story.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <blockquote>{story.quote}</blockquote>
        {story.photos.map((photo) => (
          <figure key={photo.src}>
            <img loading="lazy" src={photo.src} alt={photo.alt} />
          </figure>
        ))}
        <a className="round-pill" href="/events/stories">
          All stories
        </a>
      </article>
    </PublicPage>
  );
}
