'use client';

import { Children, type ReactNode, useId, useState } from 'react';

export default function WorkspaceTabs({
  labels,
  children,
  title,
}: {
  labels: string[];
  children: ReactNode;
  title: string;
}) {
  const [active, setActive] = useState(0);
  const base = useId();
  return (
    <>
      <div className="mw-tabs" role="tablist" aria-label={title}>
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={base + '-tab-' + i}
            aria-controls={base + '-panel-' + i}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(event) => {
              const targets: Record<string, number> = {
                ArrowLeft: (i + labels.length - 1) % labels.length,
                ArrowRight: (i + 1) % labels.length,
                Home: 0,
                End: labels.length - 1,
              };
              if (!(event.key in targets)) return;
              event.preventDefault();
              const next = targets[event.key];
              setActive(next);
              document.getElementById(base + '-tab-' + next)?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {Children.map(children, (child, i) => (
        <div
          className="mw-tabbody"
          role="tabpanel"
          id={base + '-panel-' + i}
          tabIndex={0}
          hidden={active !== i}
          aria-labelledby={base + '-tab-' + i}
        >
          {child}
        </div>
      ))}
    </>
  );
}
