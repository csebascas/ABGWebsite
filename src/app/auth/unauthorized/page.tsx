'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { canAccessMemberDashboard } from '@/lib/roles';
import AccessMessage from '../AccessMessage';

export default function Unauthorized() {
  const { data: session, status } = useSession();
  const signedIn = Boolean(session?.user);
  const hasHub = canAccessMemberDashboard(session?.user?.roles);
  if (status === 'loading') {
    return <AccessMessage section="Account" title="Checking your access" message="Loading your account details…" href="/" action="Back to the site" />;
  }
  return (
    <AccessMessage
      section={signedIn ? 'Admin' : 'Members'}
      title={signedIn ? 'This page isn’t part of your role' : 'Sign in to see this page'}
      message={signedIn ? 'Your account doesn’t have access to this area.' : 'Use your @umich.edu account to continue.'}
      action={hasHub ? 'Go to your hub' : signedIn ? 'Go to your account' : 'Sign in'}
      href={hasHub ? '/member' : signedIn ? '/welcome' : '/auth/signin'}
    >
      {session?.user && (
        <details><summary>Account details</summary>
          <p>{session.user.email}</p>
          <p>Roles: {session.user.roles?.join(', ') || 'None'}</p>
          <Link href="/auth/signin">Try a different account</Link>
        </details>
      )}
    </AccessMessage>
  );
}
