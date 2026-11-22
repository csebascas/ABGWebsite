import type { ReactNode } from 'react';
import { PageShapes, ReferenceScreen } from './ReferenceScreen';
import './public-pages.css';

export function PublicPage({
  children,
  compact = false,
  standalone = false,
}: {
  children: ReactNode;
  compact?: boolean;
  standalone?: boolean;
}) {
  if (compact || standalone)
    return (
      <main
        className={'reference-screen round-standalone round-public' + (compact ? ' round-compact' : '')}
      >
        <div className="round-wrap">{children}</div>
      </main>
    );
  return (
    <ReferenceScreen>
      <div className="ph1 round-public round-native">
        <PageShapes />
        <div className="w">{children}</div>
      </div>
    </ReferenceScreen>
  );
}

export function PageHeading({
  label,
  title,
  children,
}: {
  label?: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="round-heading">
      {label && <p>{label}</p>}
      <h1>{title}</h1>
      {children && <div>{children}</div>}
    </header>
  );
}
