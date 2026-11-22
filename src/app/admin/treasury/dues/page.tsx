"use client";
import { EmptyState, WorkspaceCard } from "@/components/workspace/WorkspaceUI";
import { useState } from "react";
import {
  BoardHead,
  MetricGrid,
  Table,
  Tabs,
} from "@/components/admin/board/Board";
export default function Dues() {
  const [tab, setTab] = useState("Unpaid");
  return (
    <>
      <BoardHead
        title="Dues"
        sub="Membership payments and payout history by semester."
      />
      <MetricGrid
        metrics={["Paid", "Collected", "Unpaid"].map((label) => ({
          label,
          value: "—",
        }))}
      />
      <Tabs labels={["Unpaid", "Paid", "All"]} active={tab} onChange={setTab} />
      <Table
        heads={["Member", "Team", "Status", "Payment method"]}
        rows={[]}
        empty="The membership dues ledger is not connected."
      />
      <WorkspaceCard title="Stripe payouts" className="card board-panel">
        <EmptyState>Payout records are unavailable.</EmptyState>
      </WorkspaceCard>
    </>
  );
}
