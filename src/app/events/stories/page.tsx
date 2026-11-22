import { PublicPage, PageHeading } from '@/components/public-site/PublicPage';
import { publicStories } from '@/lib/site-content/public-stories';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Stories · AIBG' };

export default async function Stories() {
  const stories = await publicStories();
  return (
    <PublicPage>
      <PageHeading label={<a href="/events">Events / Stories</a>} title="Stories">
        Recaps, trips and the year in review, written by members.
      </PageHeading>
      {stories.map((story) => (
        <a
          className="round-row"
          href={'/events/stories/' + encodeURIComponent(story.slug)}
          key={story.slug}
        >
          <div>
            <p className="round-meta">
              {story.category} · {story.date}
            </p>
            <h2>{story.title}</h2>
            <p>{story.summary}</p>
          </div>
          {story.image && <img src={story.image} alt="" loading="lazy" />}
        </a>
      ))}
    </PublicPage>
  );
}
