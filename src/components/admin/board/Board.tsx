"use client";
import { EmptyState } from "@/components/workspace/WorkspaceUI";
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { RecruitmentCycle } from "@/types/recruitment";

export function useRead<T>(url: string | null) {
  const [result, setResult] = useState<{
    url: string;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(
            response.status === 403
              ? "Access restricted."
              : "Unable to load records.",
          );
        return response.json() as Promise<T>;
      })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ url, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ url, error: error.message });
      });
    return () => controller.abort();
  }, [url]);
  return result?.url === url ? result : { data: undefined, error: undefined };
}
export const AdminCycleContext = createContext<{
  cycles: RecruitmentCycle[];
  error?: string;
  cycleId: string;
  select: (id: string) => void;
}>({ cycles: [], cycleId: "", select: () => {} });

export function useCycle() {
  const { cycles, cycleId, select, error } = useContext(AdminCycleContext);
  const cycle = cycles.find((c) => c._id === cycleId);
  const picker = cycles?.length ? (
    <select
      className="board-cycle"
      aria-label="Recruitment cycle"
      value={cycle?._id || ""}
      onChange={(e) => select(e.target.value)}
    >
      {cycles.map((c) => (
        <option key={c._id} value={c._id}>
          {c.name}
        </option>
      ))}
    </select>
  ) : null;
  return { cycle, cycles, error, picker };
}
export function BoardHead({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <div className="vh">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}
export function Tabs({
  labels,
  active,
  onChange,
}: {
  labels: string[];
  active: string;
  onChange: (t: string) => void;
}) {
  return (
    <div className="board-tabs" role="group" aria-label="Views">
      {labels.map((label, index) => (
        <button
          type="button"
          aria-pressed={active === label}
          key={label}
          onClick={() => onChange(label)}
          onKeyDown={(event) => {
            const offsets: Record<string, number> = {
              ArrowLeft: -1,
              ArrowRight: 1,
              Home: -index,
              End: labels.length - 1 - index,
            };
            if (!(event.key in offsets)) return;
            event.preventDefault();
            const next =
              (index + offsets[event.key] + labels.length) % labels.length;
            event.currentTarget.parentElement
              ?.querySelectorAll("button")
              [next]?.focus();
            onChange(labels[next]);
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function Table({
  heads,
  rows,
  empty,
}: {
  heads: string[];
  rows: { key: string; cells: ReactNode[] }[];
  empty: string;
}) {
  return (
    <div className="card board-table">
      <table>
        <thead>
          <tr>
            {heads.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              {row.cells.map((cell, i) => (
                <td key={i}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <div className="board-empty" role="status">
          <EmptyState>{empty}</EmptyState>
        </div>
      )}
    </div>
  );
}
export function dateET(value?: string | Date, withTime = false) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(+date)
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
        timeZone: "America/Detroit",
      }).format(date)
    : "—";
}

export function MetricGrid({
  metrics,
}: {
  metrics: { label: string; value: string | number }[];
}) {
  return (
    <div className="kpis">
      {metrics.map(({ label, value }) => (
        <div className="card kpi" key={label}>
          <p>{label}</p>
          <b>
            {typeof value === "number" ? value.toLocaleString("en-US") : value}
          </b>
        </div>
      ))}
    </div>
  );
}
