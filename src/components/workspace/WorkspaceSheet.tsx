'use client';

import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import './workspace-ui.css';
import './workspace-sheet.css';

export default function WorkspaceSheet({
  title,
  children,
  footer,
  onDismiss,
}: {
  title: string;
  children: ReactNode;
  footer: ReactNode;
  onDismiss: () => void;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useLayoutEffect(() => {
    const sheet = dialog.current;
    if (!sheet) return;
    const opener = document.activeElement;
    sheet.showModal();
    return () => {
      sheet.close();
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, []);

  function outside(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return false;
    const box = event.currentTarget.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX >= box.right ||
      event.clientY < box.top ||
      event.clientY >= box.bottom
    );
  }

  return (
    <dialog
      ref={dialog}
      className="ws-sheet"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onPointerDown={(event) => {
        pressedBackdrop.current = outside(event);
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && outside(event)) onDismiss();
        pressedBackdrop.current = false;
      }}
    >
      <header className="ws-sheet-head">
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          className="ws-sheet-close"
          onClick={onDismiss}
          aria-label="Close"
          autoFocus
        >
          ×
        </button>
      </header>
      <div className="ws-sheet-body">{children}</div>
      <footer className="ws-sheet-foot">{footer}</footer>
    </dialog>
  );
}
