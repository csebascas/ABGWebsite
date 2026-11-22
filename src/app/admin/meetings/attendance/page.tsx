import AttendanceTab from "@/components/admin/meeting-attendance/AttendanceTab";
import { BoardHead } from "@/components/admin/board/Board";
export default function MemberAttendancePage() {
  return (
    <>
      <BoardHead
        title="Attendance by member"
        sub="Member attendance history."
      />
      <section className="existing-view admin-page meeting-manager">
        <AttendanceTab />
      </section>
    </>
  );
}
