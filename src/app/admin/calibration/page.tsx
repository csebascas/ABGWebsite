"use client";
import { useEffect, useState } from "react";
import {
  BoardHead,
  Table,
  useCycle,
  useRead,
} from "@/components/admin/board/Board";
import type { ApplicationReview } from "@/types/recruitment";

type Reviewer = { name: string; id: string; count: number; total: number };
export default function Calibration() {
  const { cycle, picker, error } = useCycle();
  const applicants = useRead<{ _id: string }[]>(
    cycle?._id
      ? "/api/admin/recruitment/applications?cycleId=" +
          encodeURIComponent(cycle._id)
      : null,
  );
  const [summary, setSummary] = useState<{
    cycle: string;
    reviewers?: Reviewer[];
    error?: string;
  }>();
  useEffect(() => {
    if (!cycle?._id || !applicants.data) return;
    const cycleId = cycle._id,
      ids = applicants.data.map((a) => a._id).filter(Boolean);
    const controller = new AbortController();
    async function load() {
      const stats = new Map<string, Reviewer>();
      for (let i = 0; i < ids.length; i += 6) {
        const batches = await Promise.all(
          ids.slice(i, i + 6).map(async (id) => {
            const response = await fetch(
              "/api/admin/recruitment/reviews?applicationId=" +
                encodeURIComponent(id),
              { signal: controller.signal },
            );
            if (!response.ok)
              throw new Error("Unable to load reviewer scores.");
            return response.json() as Promise<ApplicationReview[]>;
          }),
        );
        for (const review of batches.flat()) {
          const scores = Object.values(review.scores || {}).filter((n) =>
            Number.isFinite(n),
          );
          if (!scores.length || !review.reviewerEmail) continue;
          const key = review.reviewerEmail.toLowerCase(),
            row = stats.get(key) || {
              id: key,
              name: review.reviewerName || key,
              count: 0,
              total: 0,
            };
          row.count++;
          row.total += scores.reduce((a, b) => a + b, 0) / scores.length;
          stats.set(key, row);
        }
      }
      if (!controller.signal.aborted)
        setSummary({
          cycle: cycleId,
          reviewers: [...stats.values()].sort((a, b) =>
            a.name.localeCompare(b.name),
          ),
        });
    }
    load().catch(() => {
      if (!controller.signal.aborted)
        setSummary({
          cycle: cycleId,
          error: "Unable to load reviewer scores.",
        });
    });
    return () => controller.abort();
  }, [cycle?._id, applicants.data]);
  const result = summary && summary.cycle === cycle?._id ? summary : undefined;
  const rows = result?.reviewers || [],
    count = rows.reduce((sum, r) => sum + r.count, 0);
  const avg = count ? rows.reduce((sum, r) => sum + r.total, 0) / count : 0;
  return (
    <>
      <BoardHead
        title="Calibration"
        sub="Each reviewer’s average score against the group, so harsh or lenient scoring shows up before cutoffs."
      >
        {picker}
      </BoardHead>
      <Table
        heads={[
          "Reviewer",
          "Reviews",
          "Average",
          "Compared with the group average" +
            (count ? " of " + avg.toFixed(2) : ""),
        ]}
        rows={rows.map((r) => {
          const delta = r.total / r.count - avg;
          return {
            key: r.id,
            cells: [
              r.name,
              r.count,
              (r.total / r.count).toFixed(2),
              <div className="calibration-meter">
                <i
                  aria-hidden="true"
                  style={{
                    left: Math.min(100, Math.max(0, 50 + delta * 50)) + "%",
                  }}
                />
                <span>
                  {Math.abs(delta) >= 0.4
                    ? delta > 0
                      ? "Lenient"
                      : "Harsh"
                    : "In range"}{" "}
                  · {delta.toFixed(2)}
                </span>
              </div>,
            ],
          };
        })}
        empty={
          error ||
          applicants.error ||
          result?.error ||
          (result?.reviewers || !cycle
            ? "No reviewer scores available for this cycle."
            : "Loading reviewer scores…")
        }
      />
      <p className="board-footnote">
        Scale runs from one point below to one point above the group. Flagged at
        0.4 or more either way.
      </p>
    </>
  );
}
