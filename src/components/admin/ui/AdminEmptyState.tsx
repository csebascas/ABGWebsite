'use client';
import type { ReactNode } from 'react';

interface AdminEmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export default function AdminEmptyState({ title, description, icon, action }: AdminEmptyStateProps) {
  return (
    <div className="adm-ui-empty">
      {icon && <div className="adm-ui-empty__icon">{icon}</div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="adm-ui-empty__action">{action}</div>}
    </div>
  );
}
