import type { ReactNode } from 'react';
import './workspace-ui.css';

export function WorkspaceCard({ title, action, children, className = '' }: {
  title: string; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return <section className={'ws-card ' + className}>
    <div className="ws-card-heading"><h2>{title}</h2>{action}</div>{children}
  </section>;
}

export function WorkspaceChip({ children }: { children: ReactNode }) {
  return <span className="ws-chip">{children}</span>;
}

export function StatusDot({ label, tone = 'neutral' }: {
  label: string; tone?: 'neutral' | 'positive' | 'warning' | 'negative';
}) {
  return <span className="ws-status" data-tone={tone}><i aria-hidden="true" />{label}</span>;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="ws-empty">{children}</p>;
}
