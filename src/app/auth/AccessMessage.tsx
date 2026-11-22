import { ActionArrow } from '@/components/public-site/ActionArrow';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ReferenceScreen, PageShapes } from '@/components/public-site/ReferenceScreen';
import './access-message.css';

type Props = {
  section: string;
  title: string;
  message: string;
  action: string;
  href: string;
  children?: ReactNode;
};

export default function AccessMessage({ section, title, message, action, href, children }: Props) {
  return (
    <ReferenceScreen>
      <section className="ph1 access-message-board">
        <PageShapes error />
        <div className="w">
          <p className="lbl">{section}</p>
          <h1 className="hd">{title}</h1>
          <p className="sub">{message}</p>
          <Link className="bp" href={href}>
            <span className="bp-l">{action}</span><ActionArrow />
          </Link>
          {children}
          <p className="access-help">Still stuck? <a className="tl" href="mailto:support@abgumich.org">Contact support</a>.</p>
        </div>
      </section>
    </ReferenceScreen>
  );
}
