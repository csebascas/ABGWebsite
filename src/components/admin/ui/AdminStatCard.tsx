'use client';
import type { ReactNode } from 'react';

interface AdminStatCardProps {
  label: string;
  value: ReactNode;
  subtext?: ReactNode;
  icon?: ReactNode;
  accent?: 'primary' | 'success' | 'warning' | 'neutral';
}

export default function AdminStatCard({
  label,
  value,
  subtext,
  icon,
}: AdminStatCardProps) {
  return (
    <div className="adm-ui-stat">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <p className="adm-ui-stat__label">{label}</p>
        {icon && <span className="adm-ui-stat__icon">{icon}</span>}
      </div>
      <div className="adm-ui-stat__value">{value}</div>
      {subtext && <div className="adm-ui-stat__sub">{subtext}</div>}
    </div>
  );
}
