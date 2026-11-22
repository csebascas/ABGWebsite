'use client';
interface AdminLoadingStateProps {
  message?: string;
  fullHeight?: boolean;
}

export default function AdminLoadingState({ message = 'Loading…', fullHeight = false }: AdminLoadingStateProps) {
  return (
    <div
      className="adm-ui-loading"
      style={fullHeight ? { minHeight: '200px' } : undefined}
      role="status"
      aria-live="polite"
    >
      <div className="adm-ui-loading__spinner" />
      <span style={{ fontSize: '14px', fontWeight: 500 }}>{message}</span>
    </div>
  );
}
