"use client";
import { useState } from "react";
import { BoardHead, Table, useRead } from "@/components/admin/board/Board";
import { StatusDot } from "@/components/workspace/WorkspaceUI";
import MeetingsTab from "@/components/admin/meeting-attendance/MeetingsTab";
import AttendanceTab from "@/components/admin/meeting-attendance/AttendanceTab";
import type { Meeting } from "@/types/meetings";

export default function AdminMeetingsPage() {
  const [revision, refresh] = useState(0),
    [manager, setManager] = useState<"meetings" | "attendance" | null>(null);
  const { data, error } = useRead<{ meetings: Meeting[] }>(
    "/api/admin/meetings?refresh=" + revision,
  );
  const meetings = data?.meetings || [];
  function closeManager() {
    setManager(null);
    refresh((n) => n + 1);
  }
  return (
    <div className="meeting-board">
      <BoardHead
        title="Meetings"
        sub="Open check-in, project the code, and see who came."
      >
        <a className="present-button" href="/admin/meetings/presenter">
          Open presenter screen
        </a>
      </BoardHead>
      <Table
        heads={["Meeting", "Date", "Check-in", "Checked in", ""]}
        rows={meetings.map((m) => ({
          key: m.id,
          cells: [
            <strong>{m.name}</strong>,
            new Intl.DateTimeFormat("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            }).format(new Date(m.date)),
            <StatusDot
              label={m.isOpen ? "Open" : "Closed"}
              tone={m.isOpen ? "positive" : "neutral"}
            />,
            m.attendeeCount ?? "—",
            m.isOpen ? (
              <a
                className="board-link"
                href={
                  "/admin/meetings/presenter?meeting=" +
                  encodeURIComponent(m.id)
                }
              >
                Presenter screen
              </a>
            ) : null,
          ],
        }))}
        empty={error || (data ? "No meetings yet." : "Loading meetings…")}
      />
      <div className="meeting-tools">
        <button onClick={() => setManager("meetings")}>Manage meetings</button>
        <button onClick={() => setManager("attendance")}>
          Attendance history
        </button>
      </div>
      {manager && (
        <section className="meeting-manager existing-view admin-page">
          <header>
            <h2>
              {manager === "meetings"
                ? "Manage meetings"
                : "Attendance history"}
            </h2>
            <button onClick={closeManager}>Close</button>
          </header>
          {manager === "meetings" ? <MeetingsTab /> : <AttendanceTab />}
        </section>
      )}
    </div>
  );
}
