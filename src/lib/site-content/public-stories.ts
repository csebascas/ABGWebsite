import { getDb } from '@/lib/mongodb';
import archive from './public-archive.json';

export async function publicStories() {
  const db = await getDb();
  const posts = await db
    .collection('NewsroomPost')
    .find(
      { status: 'published', slug: { $type: 'string' } },
      {
        projection: { slug: 1, title: 1, description: 1, thumbnail: 1, datePublished: 1, type: 1 },
      },
    )
    .toArray();
  const stories = posts.map((post) => ({
    slug: String(post.slug),
    title: String(post.title),
    summary: String(post.description || ''),
    category: String(post.type || 'Story'),
    date: post.datePublished
      ? new Date(post.datePublished).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'America/Detroit',
        })
      : '',
    image: String(post.thumbnail || ''),
    order: new Date(post.datePublished || 0).getTime(),
  }));
  return [
    ...stories,
    ...archive.stories
      .filter((item) => !stories.some((post) => post.slug === item.slug))
      .map((item) => ({ ...item, order: Date.parse(item.date) })),
  ].sort((a, b) => b.order - a.order);
}
