'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { currentAdminDestination, type AdminGroup } from './AdminSidebar';

export default function AdminHeader({ groups, pathname, name, email, light, toggleTheme }: {
  groups: AdminGroup[]; pathname: string; name: string; email: string; light: boolean; toggleTheme: () => void;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const account = useRef<HTMLDetailsElement>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const current = currentAdminDestination(groups, pathname);
  const results = groups.flatMap(group => group.items.filter(i => i.href).map(i => ({ ...i, group: group.name })))
    .filter(item => (item.group + ' ' + item.name).toLowerCase().includes(query.trim().toLowerCase()));
  function openSearch() {
    setQuery(''); setSelected(0);
    if (!dialog.current?.open) dialog.current?.showModal();
  }
  function navigate(href?: string) {
    if (!href) return;
    dialog.current?.close();
    if (href.startsWith('/')) router.push(href); else window.location.assign(href);
  }
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
      if (e.key === 'Escape' && account.current) account.current.open = false;
    }
    function outside(e: PointerEvent) {
      if (account.current && !account.current.contains(e.target as Node)) account.current.open = false;
    }
    window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', outside);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', outside); };
  }, []);
  useEffect(() => { dialog.current?.close(); if (account.current) account.current.open = false; }, [pathname]);
  useEffect(() => { dialog.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [selected]);
  return <header className="at">
    <p className="crumb">{current?.group && current.group + ' / '}<b>{current?.name || 'Admin'}</b></p>
    <div className="at-r">
      <button type="button" className="kbtn" onClick={openSearch} aria-keyshortcuts="Meta+K Control+K" aria-label="Search admin">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" stroke="currentColor" fill="none" strokeWidth="1.5"/><path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5"/></svg>
        <span>Search</span><kbd>⌘K</kbd>
      </button>
      <details className="uw" ref={account}><summary className="uavb" aria-label={'Account: ' + name}>{name.split(/\s+/).slice(0,2).map(s => s[0]).join('')}</summary>
        <div className="uavm"><p className="uavm-n">{name}<span>{email}</span></p>
          <button type="button" onClick={toggleTheme}>Use {light ? 'dark' : 'light'} theme</button>
          <a href="/member">Member hub</a><a href="/profile">Profile</a><a href="/">View website</a>
          <button type="button" onClick={() => signOut()}>Sign out</button>
        </div>
      </details>
    </div>
    <dialog className="kp" ref={dialog} aria-label="Search admin" onClick={e => {
      if (e.target !== dialog.current) return;
      const box = dialog.current.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.current.close();
    }}>
      <input autoFocus className="kp-i" role="combobox" aria-label="Search admin sections" aria-controls="admin-matches" aria-expanded="true" aria-activedescendant={results.length ? 'admin-match-' + selected : undefined}
        placeholder="Search admin…" value={query} onChange={e => { setQuery(e.target.value); setSelected(0); }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault(); setSelected(i => Math.max(0, Math.min(results.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))));
          } else if (e.key === 'Enter') { e.preventDefault(); navigate(results[selected]?.href); }
        }} />
      <ul className="kp-l" id="admin-matches" role="listbox" aria-label="Matching sections">{results.map((item,i) =>
        <li id={'admin-match-' + i} key={item.group + item.name} role="option" aria-selected={i === selected} onMouseEnter={() => setSelected(i)} onClick={() => navigate(item.href)}>{item.name}<small>{item.group}</small></li>
      )}</ul>{!results.length && <p className="kp-e">No matching sections.</p>}
      <p className="kp-f">↑ ↓ move · Enter open · Esc close</p>
    </dialog>
  </header>;
}
