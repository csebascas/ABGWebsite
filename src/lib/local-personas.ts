import type { Session } from 'next-auth';
import type { UserRole } from '@/types/next-auth';

type LocalPersona = { key: string; label: string; role: UserRole; destination: string };

export const localPersonas: LocalPersona[] = [
  { key: 'USER', label: 'New user', role: 'USER', destination: '/welcome' },
  { key: 'INVITED_APPLICANT', label: 'Invited applicant', role: 'USER', destination: '/portal/recruiting' },
  { key: 'MEMBER', label: 'Member', role: 'GENERAL_MEMBER', destination: '/member' },
  { key: 'PROJECT_TEAM_MEMBER', label: 'Project team member', role: 'PROJECT_TEAM_MEMBER', destination: '/member' },
  { key: 'GENERAL_MEMBER', label: 'General member', role: 'GENERAL_MEMBER', destination: '/member' },
  { key: 'VP_OPERATIONS', label: 'VP of Operations', role: 'VP_OPERATIONS', destination: '/member' },
  { key: 'VP_RECRUITMENT', label: 'VP of Recruitment', role: 'VP_RECRUITMENT', destination: '/member/recruiting' },
  { key: 'VP_MARKETING', label: 'VP of Marketing', role: 'VP_MARKETING', destination: '/member' },
  { key: 'VP_FINANCE', label: 'VP of Finance', role: 'VP_FINANCE', destination: '/member' },
  { key: 'PRESIDENT', label: 'President', role: 'PRESIDENT', destination: '/member' },
  { key: 'ADMIN', label: 'Admin', role: 'ADMIN', destination: '/admin' },
];

export function localPersonaEmail(key: string) {
  return 'aibg-preview-' + key.toLowerCase().replaceAll('_', '-') + '@example.invalid';
}

export function isUniversitySession(session: Session | null): boolean {
  return Boolean(session?.user?.email?.endsWith('@umich.edu') ||
    (process.env.NODE_ENV === 'development' && session?.user?.isLocalPersona));
}
