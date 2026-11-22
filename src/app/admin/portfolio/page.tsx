"use client";
import {
  EmptyState,
  StatusDot,
  WorkspaceCard,
} from "@/components/workspace/WorkspaceUI";
import WorkspaceSheet from "@/components/workspace/WorkspaceSheet";
import { useState } from "react";
import {
  BoardHead,
  Tabs,
  Table,
  dateET,
  useRead,
} from "@/components/admin/board/Board";
interface Project {
  id: string;
  title: string;
  status?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  teamMembers?: { name?: string; role?: string }[];
  partnerships?: { companyName?: string; name?: string }[];
}
export default function Portfolio() {
  const { data, error } = useRead<Project[]>("/api/admin/projects");
  const [tab, setTab] = useState("Project teams");
  const [detail, setDetail] = useState<Project | null>(null);
  const projects = Array.isArray(data) ? data : [];
  return (
    <>
      <BoardHead
        title="Portfolio"
        sub="Every team’s latest update, task load and next milestone."
      />
      <Tabs
        labels={["Project teams", "Committees"]}
        active={tab}
        onChange={setTab}
      />
      <WorkspaceCard title="Needs attention" className="card board-panel">
        <EmptyState>
          Team updates and overdue tasks will appear here when available.
        </EmptyState>
      </WorkspaceCard>
      <Table
        heads={[
          "Team",
          "Status",
          tab === "Committees" ? "Lead" : "Project manager",
          tab === "Committees" ? "Focus" : "Partner",
          "Next milestone",
          "Last update",
          "Tasks",
        ]}
        rows={
          tab === "Committees"
            ? []
            : projects.map((p) => ({
                key: p.id,
                cells: [
                  <button
                    className="board-link"
                    onClick={() => setDetail(p)}
                  >
                    {p.title}
                  </button>,
                  p.status ? (
                    <StatusDot
                      label={p.status.replaceAll("_", " ").toLowerCase()}
                    />
                  ) : (
                    "—"
                  ),
                  p.teamMembers?.find((m) => /manager|lead/i.test(m.role || ""))
                    ?.name || "—",
                  p.partnerships
                    ?.map((c) => c.companyName || c.name)
                    .filter(Boolean)
                    .join(", ") || "—",
                  "—",
                  "—",
                  "—",
                ],
              }))
        }
        empty={
          tab === "Committees"
            ? "No committee workspaces are connected."
            : error ||
              (data ? "No published project teams." : "Loading projects…")
        }
      />
      {detail && <WorkspaceSheet title={detail.title} onDismiss={() => setDetail(null)}
        footer={<a href="/admin/projects" className="ws-sheet-primary">Manage project portfolio</a>}>
        <p>{detail.description}</p>
        <dl><div><dt>Project dates</dt><dd>{dateET(detail.startDate)} – {dateET(detail.endDate)}</dd></div>
        <div><dt>Roster</dt><dd>{detail.teamMembers?.map(member => member.name).filter(Boolean).join(", ") || "No roster entries."}</dd></div></dl>
      </WorkspaceSheet>}
      <a className="board-link board-footer-link" href="/admin/projects">
        Manage projects
      </a>
    </>
  );
}
