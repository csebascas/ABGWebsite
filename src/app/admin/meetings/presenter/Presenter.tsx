"use client";
import { useState } from "react";
import type { Meeting } from "@/types/meetings";
import { BoardHead, useRead } from "@/components/admin/board/Board";
export default function Presenter({ initialId }: { initialId: string }) {
  const { data, error } = useRead<{ meetings: Meeting[] }>(
    "/api/admin/meetings",
  );
  const open = data?.meetings.filter((m) => m.isOpen) || [];
  const [choice, setChoice] = useState(initialId);
  const meeting = open.find((m) => m.id === choice) || open[0];
  const detail = useRead<{ qrCodeDataUrl?: string }>(
    meeting ? "/api/admin/meetings/" + encodeURIComponent(meeting.id) : null,
  );
  return (
    <>
      <BoardHead
        title="Presenter screen"
        sub={meeting?.name || "Meeting check-in"}
      />
      {meeting ? (
        <section className="card presenter-frame">
          {open.length > 1 && (
            <select
              value={meeting.id}
              onChange={(e) => setChoice(e.target.value)}
              aria-label="Open meeting"
            >
              {open.map((m) => (
                <option value={m.id} key={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          )}
          <h2>Scan to check in</h2>
          {detail.data?.qrCodeDataUrl ? (
            <img
              src={detail.data.qrCodeDataUrl}
              alt="Meeting check-in QR code"
            />
          ) : (
            <p>{detail.error || "Loading QR code…"}</p>
          )}
          <strong>{meeting.code}</strong>
        </section>
      ) : (
        <section className="card board-panel">
          <p>
            {error ||
              (data ? "No meetings have open check-in." : "Loading meetings…")}
          </p>
          <a className="board-link" href="/admin/meetings">
            Manage meetings
          </a>
        </section>
      )}
    </>
  );
}
