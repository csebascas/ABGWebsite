import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { canAccessMemberDashboard } from '@/lib/roles';
import { getActiveCycle, getApplicationByUser } from '@/lib/recruitment/db';
import { PageShapes, ReferenceScreen } from '@/components/public-site/ReferenceScreen';
import './onboarding.css';

export default async function WelcomePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/auth/signin?callbackUrl=/welcome');
  if (session.user.roles.includes('ADMIN')) redirect('/admin');
  if (canAccessMemberDashboard(session.user.roles)) redirect('/member');

  const cycle = await getActiveCycle();
  const application = cycle?._id && await getApplicationByUser(cycle._id, session.user.id || session.user.email!);
  if (application) redirect('/portal');
  const firstName = session.user.name?.trim().split(/\s+/)[0];
  return (
    <ReferenceScreen>
      <section className="ph1 onboard welcome-account">
        <PageShapes />
        <div className="w">
          <p className="lbl">You’re signed in</p>
          <h1 className="hd">Welcome to AIBG{firstName ? <>,<br />{firstName}.</> : '.'}</h1>
          <p className="sub">There are two ways in. Pick one now. You can always do the other later.</p>
          <div className="welcome-choices">
            <Link href="/portal">
              <span>Selective{cycle?.name && ' · ' + cycle.name}</span>
              <h2 className="hd">Apply to a project team</h2>
              <p>Spend a semester building AI with a real company. An application and two interview rounds.</p>
              <strong>Applicant portal <i aria-hidden="true">→</i></strong>
            </Link>
            <Link href="/join">
              <span>Open to everyone · $50 a semester</span>
              <h2 className="hd">Become a general member</h2>
              <p>Come to club events and choose a committee to help run the club.</p>
              <strong>Join now <i aria-hidden="true">→</i></strong>
            </Link>
          </div>
          <p className="welcome-more"><Link className="tl" href="/profile">Set up your profile</Link> · <Link className="tl" href="/">Go to the homepage</Link></p>
        </div>
      </section>
    </ReferenceScreen>
  );
}
