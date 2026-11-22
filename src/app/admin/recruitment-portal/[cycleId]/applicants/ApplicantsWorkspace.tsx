"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FunnelIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useCycle } from "@/components/admin/board/Board";
import { getTrackConfig, TRACK_FILTER_OPTIONS } from "@/lib/tracks";
import type { ApplicationStage } from "@/types/recruitment";

export type ApplicantRow = {
  _id: string;
  name: string;
  email: string;
  track: string;
  stage: string;
  reviewCount: number;
  averageScore?: number;
  submittedAt?: string;
};
type ViewFilter = {
  label: string;
  query: string;
  stage: string;
  track: string;
  mine: boolean;
};
const all: ViewFilter = {
  label: "All",
  query: "",
  stage: "",
  track: "",
  mine: false,
};
const defaults = [
  all,
  { ...all, label: "Needs my review", mine: true },
  { ...all, label: "Round 1", stage: "interview_round1" },
];
const groupStages: Record<string, string> = {
  interview_round1: "Round 1",
  interview_round2: "Round 2",
  accepted: "Accepted",
  rejected: "Not selected",
};
export default function ApplicantsWorkspace({
  rows,
  stages,
  onOpen,
  onMove,
  onExport,
}: {
  rows: ApplicantRow[];
  stages: { value: ApplicationStage; label: string }[];
  onOpen: (id: string) => void;
  onMove: (id: string, stage: ApplicationStage) => void;
  onExport: (rows: ApplicantRow[]) => void;
}) {
  const { cycles, cycle } = useCycle(),
    router = useRouter(),
    email = useSession().data?.user?.email?.toLowerCase();
  const [mode, setMode] = useState("Table"),
    [filter, setFilter] = useState<ViewFilter>(all),
    [saved, setSaved] = useState<ViewFilter[]>([]),
    [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState<string[]>([]),
    [reviewed, setReviewed] = useState<Record<string, boolean>>({}),
    [sort, setSort] = useState<"asc" | "desc" | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function mine() {
      const checked: Record<string, boolean> = {};
      for (let i = 0; i < rows.length; i += 6) {
        await Promise.all(
          rows.slice(i, i + 6).map(async (row) => {
            if (!row.reviewCount) {
              checked[row._id] = false;
              return;
            }
            const response = await fetch(
              "/api/admin/recruitment/reviews?applicationId=" +
                encodeURIComponent(row._id),
              { signal: controller.signal },
            );
            if (response.ok) {
              const reviews = (await response.json()) as {
                reviewerEmail?: string;
              }[];
              checked[row._id] = reviews.some(
                (r) => r.reviewerEmail?.toLowerCase() === email,
              );
            }
          }),
        );
      }
      if (!controller.signal.aborted) setReviewed(checked);
    }
    if (email) mine().catch(() => {});
    return () => controller.abort();
  }, [rows, email]);
  const change = (next: ViewFilter) => {
    setFilter(next);
    setSelected([]);
  };
  const visible = rows.filter(
    (row) =>
      (!filter.stage || row.stage === filter.stage) &&
      (!filter.track || row.track === filter.track) &&
      (!filter.mine || reviewed[row._id] === false) &&
      [row.name, row.email, row.track].some((v) =>
        v?.toLowerCase().includes(filter.query.toLowerCase()),
      ),
  );
  if (sort)
    visible.sort(
      (a, b) =>
        (sort === "asc" ? 1 : -1) * (a.name || "").localeCompare(b.name || ""),
    );
  const stageLabel = (id: string) =>
    groupStages[id] || stages.find((s) => s.value === id)?.label || id;
  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  const reviewText = (row: ApplicantRow) =>
    !row.reviewCount
      ? "Not yet"
      : reviewed[row._id] === undefined
        ? "—"
        : reviewed[row._id]
          ? "Reviewed"
          : "Not yet";
  const stagePicker = (row: ApplicantRow) => (
    <select
      aria-label={"Move " + row.name + " to stage"}
      value=""
      onChange={(e) => {
        if (e.target.value) onMove(row._id, e.target.value as ApplicationStage);
      }}
    >
      <option value="">Move to…</option>
      {stages.map((s) => (
        <option value={s.value} key={s.value}>
          {stageLabel(s.value)}
        </option>
      ))}
    </select>
  );
  return (
    <div className="applicants-native" onKeyDown={event=>{
      if (mode !== 'Table' || event.altKey || event.metaKey || event.ctrlKey || ['INPUT','SELECT','TEXTAREA'].includes((event.target as HTMLElement).tagName)) return;
      if (event.key !== 'j' && event.key !== 'k') return;
      const buttons=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('tbody td:nth-child(2) button'));
      const index=buttons.indexOf(document.activeElement as HTMLButtonElement);
      if(buttons.length){event.preventDefault();buttons[Math.min(buttons.length-1,Math.max(0,index+(event.key==='j'?1:-1)))].focus();}
    }}>
      <div className="vh">
        <div>
          <h1>
            Applicants <span>·</span>{" "}
            <select
              aria-label="Applicants recruitment cycle"
              value={cycle?._id || ""}
              onChange={(e) =>
                router.push(
                  "/admin/recruitment-portal/" +
                    encodeURIComponent(e.target.value) +
                    "/applicants",
                )
              }
            >
              {cycles.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </h1>
          <p>{rows.length} applicants</p>
        </div>
        <div className="seg2">
          {["Table", "Board"].map((label) => (
            <button
              type="button"
              key={label}
              onClick={() => setMode(label)}
              aria-pressed={mode === label}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="tv">
        {[...defaults, ...saved].map((view) => (
          <button
            key={view.label}
            aria-pressed={view.label === filter.label}
            onClick={() => change(view)}
          >
            {view.label}
          </button>
        ))}
        <button
          onClick={() => {
            const view = { ...filter, label: "View " + (saved.length + 1) };
            setSaved([...saved, view]);
            change(view);
          }}
        >
          + Save view
        </button>
      </div>
      <div className="tbar">
        <label className="srchw">
          <MagnifyingGlassIcon width={16} />
          <input
            type="search"
            aria-label="Search applicants"
            placeholder="Search applicants"
            value={filter.query}
            onChange={(e) => change({ ...filter, query: e.target.value })}
          />
        </label>
        <div className="fw">
          <button
            className="fbtn2"
            aria-expanded={showFilters}
            onClick={() => setShowFilters(!showFilters)}
          >
            <FunnelIcon width={16} />
            Filter
          </button>
          {showFilters && (
            <div className="fpop" role="group" aria-label="Applicant filters">
              <label>
                Stage
                <select
                  value={filter.stage}
                  onChange={(e) => change({ ...filter, stage: e.target.value })}
                >
                  <option value="">All stages</option>
                  {stages.map((s) => (
                    <option key={s.value} value={s.value}>
                      {stageLabel(s.value)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Track
                <select
                  value={filter.track}
                  onChange={(e) => change({ ...filter, track: e.target.value })}
                >
                  {TRACK_FILTER_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={() => change(all)}>Clear all</button>
              <button onClick={() => setShowFilters(false)}>Done</button>
            </div>
          )}
        </div>
        {filter.stage && (
          <button
            className="filter-chip"
            onClick={() => change({ ...filter, stage: "" })}
          >
            {stageLabel(filter.stage)} ×
          </button>
        )}
        {filter.track && (
          <button
            className="filter-chip"
            onClick={() => change({ ...filter, track: "" })}
          >
            {(getTrackConfig(filter.track as any)?.label || filter.track)} ×
          </button>
        )}
        <span className="tcount">
          {visible.length} of {rows.length}
        </span>
      </div>
      {mode === "Table" ? (
        <div className="card tblw">
          <table aria-label="Applicants">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={
                      !!visible.length &&
                      visible.every((r) => selected.includes(r._id))
                    }
                    onChange={(e) =>
                      setSelected(
                        e.target.checked ? visible.map((r) => r._id) : [],
                      )
                    }
                  />
                </th>
                <th
                  aria-sort={
                    sort === "desc"
                      ? "descending"
                      : sort === "asc"
                        ? "ascending"
                        : "none"
                  }
                >
                  <button
                    onClick={() => setSort(sort === "asc" ? "desc" : "asc")}
                  >
                    Applicant ↕
                  </button>
                </th>
                <th>Track</th>
                <th>Stage</th>
                <th>Reviews</th>
                <th>You</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr
                  key={row._id}
                  data-selected={selected.includes(row._id)}
                  onClick={() => onOpen(row._id)}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.includes(row._id)}
                      aria-label={"Select " + row.name}
                      onChange={() => toggle(row._id)}
                    />
                  </td>
                  <td>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpen(row._id);
                      }}
                    >
                      {row.name}
                    </button>
                  </td>
                  <td>{(getTrackConfig(row.track as any)?.label || row.track)}</td>
                  <td>
                    <span className={"stage-dot stage-" + row.stage} />
                    {stageLabel(row.stage)}
                  </td>
                  <td>{row.reviewCount}</td>
                  <td>{reviewText(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visible.length && (
            <p className="no-apps">
              {rows.length
                ? "No applicants match."
                : "No applications yet. They show up here as people apply."}
            </p>
          )}
        </div>
      ) : (
        <div className="applicant-columns">
          {stages
            .filter(
              (s) =>
                Object.keys(groupStages).includes(s.value) ||
                s.value === "submitted" ||
                visible.some((r) => r.stage === s.value),
            )
            .map((s) => {
              const list = visible.filter((r) => r.stage === s.value);
              return (
                <section key={s.value}>
                  <h3>
                    {stageLabel(s.value)} <small>{list.length}</small>
                  </h3>
                  {list.map((row) => (
                    <div className="stage-app" key={row._id}>
                      <button onClick={() => onOpen(row._id)}>
                        <b>{row.name}</b>
                        <span>
                          {(getTrackConfig(row.track as any)?.label || row.track)} ·{" "}
                          {row.reviewCount} reviews
                        </span>
                      </button>
                      {stagePicker(row)}
                    </div>
                  ))}
                </section>
              );
            })}
        </div>
      )}
      <div className="app-utilities">
        {mode==='Table' && <span className="key-hint"><kbd>j</kbd> <kbd>k</kbd> move · <kbd>Enter</kbd> open</span>}
        {selected.length > 0 && (
          <>
            <strong>{selected.length} selected</strong>
            <button onClick={() => setSelected([])}>Clear</button>
          </>
        )}
        <button
          onClick={() =>
            onExport(
              selected.length
                ? visible.filter((r) => selected.includes(r._id))
                : visible,
            )
          }
        >
          Export CSV
        </button>
      </div>
    </div>
  );
}
