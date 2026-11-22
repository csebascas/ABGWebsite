"use client";
import { useState } from "react";
import { BoardHead, Table, Tabs } from "@/components/admin/board/Board";
export default function Reimbursements() {
  const [tab, setTab] = useState("Pending");
  return (
    <>
      <BoardHead
        title="Reimbursements"
        sub="Review receipts submitted for team and event expenses."
      />
      <Tabs
        labels={["Pending", "Approved", "Paid", "Denied"]}
        active={tab}
        onChange={setTab}
      />
      <Table
        heads={[
          "Member",
          "For",
          "Team or event",
          "Amount",
          "Submitted",
          "Receipt",
        ]}
        rows={[]}
        empty={
          "No " +
          tab.toLowerCase() +
          " receipts to display. Reimbursement records are not connected."
        }
      />
    </>
  );
}
