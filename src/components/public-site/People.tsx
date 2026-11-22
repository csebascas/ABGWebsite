'use client';
import { useRef, useState } from 'react';

export type Person = {
  id: string;
  name: string;
  role: string;
  group: string;
  photo?: string;
  bio?: string;
  linkedIn?: string;
  major?: string;
  year?: string;
  project?: string;
};

export default function People({ people }: { people: Person[] }) {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<Person>();
  const dialog = useRef<HTMLDialogElement>(null);
  const groups = [...new Set(people.map((person) => person.group))];
  if (!people.length) return <p>No profiles have been published yet.</p>;
  return (
    <>
      <div className="round-filters" aria-label="Filter people">
        {['All', ...groups].map((group) => (
          <button key={group} aria-pressed={filter === group} onClick={() => setFilter(group)}>
            {group}
            <span>
              {group === 'All'
                ? people.length
                : people.filter((person) => person.group === group).length}
            </span>
          </button>
        ))}
      </div>
      {groups
        .filter((group) => filter === 'All' || group === filter)
        .map((group) => (
          <section key={group}>
            <h2>{group}</h2>
            <div className="round-grid">
              {people
                .filter((person) => person.group === group)
                .map((person) => (
                  <button
                    className="round-person"
                    key={person.id}
                    onClick={() => {
                      setSelected(person);
                      dialog.current?.showModal();
                    }}
                  >
                    {person.photo ? (
                      <img src={person.photo} alt="" loading="lazy" />
                    ) : (
                      <span className="round-initials">
                        {person.name
                          .split(/\s+/)
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                    )}
                    <b className="round-person-name">{person.name}</b>
                    {person.role}
                  </button>
                ))}
            </div>
          </section>
        ))}
      <dialog
        className="round-dialog"
        ref={dialog}
        aria-labelledby="person-title"
        onClick={(event) => {
          if (
            event.target === dialog.current &&
            event.clientX < dialog.current!.getBoundingClientRect().left
          )
            dialog.current?.close();
        }}
      >
        <button className="round-pill" onClick={() => dialog.current?.close()}>
          Close
        </button>
        <h2 id="person-title">{selected?.name}</h2>
        <p>{selected?.role}</p>
        {selected?.photo && <img src={selected.photo} alt="" />}
        <p>{[selected?.major, selected?.year, selected?.project].filter(Boolean).join(' · ')}</p>
        <p>{selected?.bio}</p>
        {selected?.linkedIn && /^https?:\/\//i.test(selected.linkedIn) && (
          <a href={selected.linkedIn}>LinkedIn</a>
        )}
      </dialog>
    </>
  );
}
