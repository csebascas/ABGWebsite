import AccessMessage from '../AccessMessage';

const messages: Record<string, string> = {
  AccessDenied: 'Use your University of Michigan (@umich.edu) account to sign in.',
  Verification: 'We couldn’t verify your sign-in. Please try again.',
  OAuthAccountNotLinked: 'This email address is already linked to another account.',
  EmailSignin: 'We couldn’t send the sign-in email. Please try again.',
  CredentialsSignin: 'Check your sign-in details and try again.',
};

export default async function AuthError({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error = '' } = await searchParams;
  const needsSession = error === 'SessionRequired';
  const browserHelp = ['OAuthSignin', 'OAuthCallback', 'Callback', 'OAuthCreateAccount', 'EmailCreateAccount'].includes(error);
  return (
    <AccessMessage
      section={needsSession ? 'Members' : 'Sign-in'}
      title={needsSession ? 'Sign in to see this page' : 'Sign-in didn’t finish'}
      message={needsSession ? 'Sign in with your @umich.edu account to continue.' : Object.hasOwn(messages, error) ? messages[error] : 'The sign-in didn’t complete. Please try again.'}
      action={needsSession ? 'Sign in' : 'Try again'}
      href="/auth/signin"
    >
      {browserHelp && <details><summary>Using an in-app browser?</summary><p>Open this link in Safari, Chrome or Firefox and try signing in there. You can also try a private window.</p></details>}
    </AccessMessage>
  );
}
