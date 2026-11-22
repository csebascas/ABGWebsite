'use client';
import type { ReactNode } from 'react';

interface AdminSectionProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function AdminSection({
  title,
  description,
  actions,
  footer,
  children,
  className = '',
}: AdminSectionProps) {
  return (
    <section className={`adm-ui-card ${className}`}>
      <div className="adm-ui-card__head">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {actions && <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>{actions}</div>}
      </div>
      <div className="adm-ui-card__body">{children}</div>
      {footer && <div className="adm-ui-card__foot">{footer}</div>}
    </section>
  );
}
