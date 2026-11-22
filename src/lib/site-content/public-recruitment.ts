import { getActiveCycle, getUpcomingCycle } from '@/lib/recruitment/db';

export async function publicRecruitmentLink() {
  const cycle = (await getActiveCycle()) || (await getUpcomingCycle());
  if (cycle) {
    const now = Date.now(),
      open = new Date(cycle.portalOpenAt).getTime();
    const close = Math.min(
      new Date(cycle.portalCloseAt).getTime(),
      new Date(cycle.applicationDueAt).getTime(),
    );
    if (now >= open && now < close)
      return { title: 'Apply to AIBG', subtitle: cycle.name, href: '/portal' };
    if (open > now)
      return {
        title:
          'Applications open ' +
          new Date(open).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            timeZone: 'America/Detroit',
          }),
        subtitle: cycle.name,
        href: '/recruitment',
      };
  }
  return {
    title: 'Recruitment',
    subtitle: 'Explore project teams and the application timeline',
    href: '/recruitment',
  };
}
