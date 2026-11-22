import Link from 'next/link';
import type { CSSProperties } from 'react';
import { recruitmentContentStore } from '@/lib/recruitment/content';
import './levels.css';

export const dynamic = 'force-dynamic';

export default async function MemberLevelsPage() {
  const content = await recruitmentContentStore.getMemberLevels();
  const levels = [
    { title: content.visitorTitle, details: content.visitorBullets },
    { title: content.generalTitle, details: content.generalBullets, link: '/general-membership', action: 'Become a member' },
    { title: content.projectTitle, details: content.projectBullets, link: '/recruitment', action: 'Apply to AIBG' },
    { title: content.managerTitle, details: content.managerBullets },
    { title: content.boardTitle, details: content.boardBullets },
  ];
  return <main className="member-levels">
    <Link href="/recruitment">Recruitment</Link> / Member levels
    <h1>{content.heroTitle}</h1>
    <p>Five ways to be part of AIBG.</p>
    <ol>{levels.map((level, index) => <li key={index} style={{ '--i': index } as CSSProperties}>
      <small>Level {index + 1}</small><h2>{level.title.replace(/:$/, '')}</h2>
      <ul>{level.details.filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}</ul>
      {level.link && <Link href={level.link}>{level.action} →</Link>}
    </li>)}</ol>
    {content.footerLines.map((line, i) => <p key={i}>{line}</p>)}
  </main>;
}
