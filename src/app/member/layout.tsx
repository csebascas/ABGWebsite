import { AccountNav } from '@/components/workspace/AccountNav';
import './workspace.css';

export default function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="member-workspace">
      <AccountNav area="Member hub" />
      <main className="mw-main">{children}</main>
    </div>
  );
}
