"use client";
import { useState } from "react";
import { BoardHead, useCycle, useRead } from "@/components/admin/board/Board";
export default function Rollover() {
  const [step, setStep] = useState(0);
  const { cycle } = useCycle();
  const projects = useRead<{ id: string; title: string }[]>(
    "/api/admin/projects",
  );
  const steps = [
    "Archive project teams",
    "Reset dues status",
    "Carry over committees",
    "Open the new recruitment cycle",
  ];
  return (
    <>
      <BoardHead
        title="Semester rollover"
        sub="Review the four steps for closing the semester."
      />
      <div className="rollover-grid">
        <ol className="card rollover-steps">
          {steps.map((s, i) => (
            <li key={s}>
              <button
                aria-current={i === step ? "step" : undefined}
                onClick={() => setStep(i)}
              >
                <span>{i + 1}</span>
                {s}
              </button>
            </li>
          ))}
        </ol>
        <section className="card board-panel rollover-body" key={step}>
          <h2>{steps[step]}</h2>
          {step === 0 && (
            <>
              <p>
                Review the current project teams before closing the semester.
              </p>
              <ul>
                {projects.data?.map((p) => (
                  <li key={p.id}>{p.title}</li>
                ))}
              </ul>
              <p>
                {projects.error ||
                  (projects.data?.length
                    ? "Team archiving is unavailable."
                    : "No published teams available to archive.")}
              </p>
            </>
          )}
          {step === 1 && (
            <p>
              Semester dues history is unavailable. No payments can be carried
              over or reset.
            </p>
          )}
          {step === 2 && (
            <p>Committee membership records are unavailable for carryover.</p>
          )}
          {step === 3 && (
            <>
              <p>
                {cycle
                  ? "Current recruitment cycle: " + cycle.name
                  : "No active cycle available."}
              </p>
              <a href="/admin/recruitment-portal" className="board-link">
                Open recruitment cycles
              </a>
            </>
          )}
          <div className="board-step-controls">
            <button disabled={!step} onClick={() => setStep(step - 1)}>
              Back
            </button>
            <button disabled={step === 3} onClick={() => setStep(step + 1)}>
              Next step
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
