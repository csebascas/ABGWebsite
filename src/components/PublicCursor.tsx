'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { mountPublicCursor } from '../../public/redesign/assets/public-cursor.mjs';
import '../../public/redesign/assets/public-cursor.css';

export default function PublicCursor() {
  const pathname = usePathname();
  useEffect(() => mountPublicCursor(), [pathname]);
  return null;
}
