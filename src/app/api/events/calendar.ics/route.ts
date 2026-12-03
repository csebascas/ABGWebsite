import { getDb } from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import { buildIcs, eventToCalendarItem, type CalendarItem } from '@/lib/calendar-links';

export const dynamic = 'force-dynamic';

// Subscribable iCalendar feed of published events (Google Calendar "From URL", Apple/Outlook).
export async function GET() {
  let events: any[];
  try {
    const db = await getDb('abg-website');
    events = await db
      .collection('Event')
      // Same filter as /api/events (the public page): published main events only.
      .find({
        published: { $in: [true, 1] },
        $or: [{ isMainEvent: { $in: [true, 1] } }, { isMainEvent: { $exists: false } }],
      })
      .toArray();
  } catch (error) {
    console.error('Error building events calendar feed:', error);
    return new NextResponse('Failed to build calendar', { status: 500 });
  }

  // Same eventDate -> date fallback as the public /events page.
  const items = events
    .map(eventToCalendarItem)
    .filter((item): item is CalendarItem => item !== null)
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  return new NextResponse(buildIcs(items, 'ABG at Michigan Events'), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
