import { ActionArrow } from '@/components/public-site/ActionArrow';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ReferenceScreen, PageShapes } from '@/components/public-site/ReferenceScreen';
import '../welcome/onboarding.css';

export default async function JoinPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/auth/signin?callbackUrl=/join');
  return (
    <ReferenceScreen>
      <section className="ph1 onboard">
        <PageShapes />
        <div className="w dues-layout">
          <div>
            <p className="lbl">General membership</p>
            <h1 className="hd">Join for the semester</h1>
            <p className="sub">General membership is open to all Michigan students. Pay your semester dues to join.</p>
            <ul className="join-benefits">
              <li>Club events, workshops and info sessions</li>
              <li>A committee in Tech, Marketing, Client Acquisition, Finance or Conference</li>
              <li>Access to the member hub</li>
            </ul>
          </div>
          <aside className="dues-summary" aria-label="Membership dues">
            <dl>
              <div><dt>General membership</dt><dd>One semester</dd></div>
              <div><dt>Signed in as</dt><dd>{session.user.email}</dd></div>
              <div><dt>Total</dt><dd className="hd">$50</dd></div>
            </dl>
            <a className="bp" href="https://venmo.com/u/seangretz"><span className="bp-l">Open Venmo</span><ActionArrow /></a>
            <p>Include your full name, U-M email and “ABG General Dues” in the payment note so Finance can match it to your account.</p>
            <Link className="tl" href="/general-membership">Membership details</Link>
          </aside>
        </div>
      </section>
    </ReferenceScreen>
  );
}
