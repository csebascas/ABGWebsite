import Link from "next/link";
import { BoardHead } from "@/components/admin/board/Board";
import { WorkspaceCard } from "@/components/workspace/WorkspaceUI";
import { publicRecruitmentLink } from "@/lib/site-content/public-recruitment";

export default async function SiteStatus() {
  const recruitment = await publicRecruitmentLink();
  return (
    <>
      <BoardHead
        title="Site status"
        sub="Recruitment, conference and featured event settings for the public site."
      />
      <div className="status-panels">
        <WorkspaceCard
          title="Recruitment"
          className="board-panel card"
          action={<Link href="/admin/recruitment/setup">Cycle setup →</Link>}
        >
          <strong>{recruitment.title}</strong>
          <p>{recruitment.subtitle}</p>
        </WorkspaceCard>
        <WorkspaceCard
          title="Conference"
          className="board-panel card"
          action={<Link href="/admin/conference">Manage conference →</Link>}
        >
          <p>
            Conference details and registration settings live in the conference
            editor.
          </p>
        </WorkspaceCard>
        <WorkspaceCard
          title="Featured event"
          className="board-panel card"
          action={<Link href="/admin/events">Manage events →</Link>}
        >
          <p>
            Manage event visibility and featured placement in the events editor.
          </p>
        </WorkspaceCard>
      </div>
    </>
  );
}
