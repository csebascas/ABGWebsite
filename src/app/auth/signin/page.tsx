'use client';
import { signIn, getProviders, getSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, Suspense } from 'react';
import './signin.css';
import { FcGoogle } from 'react-icons/fc';

function SignInContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const callbackUrl = searchParams?.get('callbackUrl') || '/welcome';

  useEffect(() => {
    let active = true;
    async function load() {
      if (process.env.NODE_ENV === 'development' && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
        const providers = await getProviders();
        if (providers?.['dev-login']) {
          return;
        }
      }
      const session = await getSession();
      if (active && session) {
        let destination = '/';
        try {
          const target = new URL(callbackUrl, window.location.origin);
          if (target.origin === window.location.origin) destination = target.href;
        } catch {
          // An invalid callback returns to the site home.
        }
        router.replace(destination);
      }
    }
    void load();
    return () => { active = false; };
  }, [router, callbackUrl]);

  const [signingIn, setSigningIn] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const account = useRef<HTMLElement>(null);

  useEffect(() => {
    const panel = account.current;
    if (!panel) return;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
    function move(event: PointerEvent) {
      if (!motion.matches || !panel) return;
      const bounds = panel.getBoundingClientRect();
      panel.style.setProperty('--pointer-x', ((event.clientX - bounds.left) / bounds.width - 0.5) * 14 + 'px');
      panel.style.setProperty('--pointer-y', ((event.clientY - bounds.top) / bounds.height - 0.5) * 14 + 'px');
    }
    function reset() {
      panel?.style.removeProperty('--pointer-x');
      panel?.style.removeProperty('--pointer-y');
    }
    function restore() { setSigningIn(false); }
    panel.addEventListener('pointermove', move);
    panel.addEventListener('pointerleave', reset);
    window.addEventListener('pageshow', restore);
    return () => {
      panel.removeEventListener('pointermove', move);
      panel.removeEventListener('pointerleave', reset);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  async function handleSignIn() {
    setSigningIn(true);
    setGoogleError('');
    try {
      const result = await signIn('google', { callbackUrl, redirect: false });
      if (result?.error) throw new Error(result.error);
      if (result?.url) window.location.assign(result.url);
    } catch {
      setSigningIn(false);
      setGoogleError('Google sign-in could not start. Please try again.');
    }
  }

  return (
    <div className="aibg-signin">
      <a href="/" className="signin-back">Back to the site</a>
      <main className="signin-main">
        <div className="signin-photo"><img src="/redesign/assets/aibg-group.jpeg" alt="AIBG members together on the stairs at Michigan Ross" /></div>
        <section className="signin-account" ref={account}>
          <div className="signin-shapes" aria-hidden="true"><div className="sh top k"  data-py="-40" data-rot="-12" aria-hidden="true"><svg width="200" height="200" viewBox="0 0 200 200"><circle className="p" pathLength="1" cx="100" cy="100" r="99"></circle></svg></div><div className="sh top"  data-py="-65" data-rot="-12" aria-hidden="true"><svg width="64" height="64" viewBox="0 0 64 64"><path className="p" pathLength="1" d="M32 1 63 32 32 63 1 32Z"></path></svg></div><div className="sh top"  data-py="-90" data-rot="6" aria-hidden="true"><svg width="36" height="36" viewBox="0 0 36 36"><circle className="p" pathLength="1" cx="18" cy="18" r="17"></circle><circle className="p" pathLength="1" cx="18" cy="18" r="12.2"></circle></svg></div><div className="sh top"  data-py="-115" data-rot="10" aria-hidden="true"><svg width="80" height="80" viewBox="0 0 80 80"><path className="p" pathLength="1" d="M40 1 79 69.6 1 69.6Z"></path></svg></div></div>
          <div className="signin-content">
            <img className="signin-logo" src="/redesign/assets/bc14532279f6ddb3.png" alt="AI Business Group" />
            <h1>Sign in</h1>
            <p>One account for members, applicants and the board.</p>
            <button type="button" className="signin-google" onClick={handleSignIn} disabled={signingIn}>
              <FcGoogle aria-hidden="true" /> Continue with Google
            </button>
            <p className="signin-note">Use your @umich.edu account. Your first sign-in creates your AIBG account.</p>
            {googleError && <p role="alert">{googleError}</p>}
          </div>
        </section>
      </main>
      {signingIn && <div className="signin-wait" role="status">
        <div><img src="/redesign/assets/bc14532279f6ddb3.png" alt="AI Business Group" />
          <p>Signing you in<span className="signin-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></p>
        </div>
      </div>}
    </div>
  );
}

export default function SignIn() {
  return <Suspense fallback={<main className="aibg-signin">Loading sign-in…</main>}><SignInContent /></Suspense>;
}
