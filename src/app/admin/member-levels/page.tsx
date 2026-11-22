"use client";
import { useEffect, useState } from "react";

export default function AdminMemberLevelsPage() {
  const [levels, setLevels] = useState<any>(null);
  const [original, setOriginal] = useState<any>(null);
  const [active, setActive] = useState("visitor");
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/admin/recruitment/member-levels");
        const data = await res.json();
        if (res.ok) {
          setLevels(data);
          setOriginal(data);
        }
      } catch {
        setSaveStatus("Unable to load member levels.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const save = async () => {
    if (!levels) return;
    setSaving(true);
    setSaveStatus("");
    try {
      const response = await fetch("/api/admin/recruitment/member-levels", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(levels),
      });
      if (response.ok) setOriginal(levels);
      setSaveStatus(
        response.ok ? "Changes saved." : "Could not save your changes.",
      );
    } catch {
      setSaveStatus("Could not save your changes.");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    setSaveStatus("");
  }, [levels]);

  if (loading) return <div className="glass-card p-6">Loading...</div>;
  if (!levels)
    return <div className="glass-card p-6">Failed to load content.</div>;

  const keys = ["visitor", "general", "project", "manager", "board"];
  const dirty = JSON.stringify(levels) !== JSON.stringify(original);
  return (
    <>
      <div className="vh">
        <div>
          <h1>Member levels</h1>
          <p>Edit the public membership ladder and preview your changes.</p>
        </div>
        <div className="board-step-controls">
          <button
            disabled={!dirty || saving}
            onClick={() => {
              setLevels(original);
              setSaveStatus("");
            }}
          >
            Discard
          </button>
          <button disabled={!dirty || saving} onClick={save}>
            {saving ? "Publishing…" : "Publish changes"}
          </button>
        </div>
      </div>
      <div className="board-split">
        <section className="card board-panel level-form">
          <h2>Edit levels</h2>
          <label>
            Hero title
            <input
              value={levels.heroTitle || ""}
              onChange={(e) =>
                setLevels({ ...levels, heroTitle: e.target.value })
              }
            />
          </label>
          <div className="board-tabs">
            {keys.map((key, i) => (
              <button
                key={key}
                aria-label={"Level " + (i + 1)}
                aria-pressed={active === key}
                onClick={() => setActive(key)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <label>
            Level title
            <input
              value={levels[active + "Title"] || ""}
              onChange={(e) =>
                setLevels({ ...levels, [active + "Title"]: e.target.value })
              }
            />
          </label>
          <label>
            Benefits (one per line)
            <textarea
              rows={5}
              value={(levels[active + "Bullets"] || []).join("\n")}
              onChange={(e) =>
                setLevels({
                  ...levels,
                  [active + "Bullets"]: e.target.value.split("\n"),
                })
              }
            />
          </label>
          <label>
            Footer (one paragraph per line)
            <textarea
              rows={3}
              value={(levels.footerLines || []).join("\n")}
              onChange={(e) =>
                setLevels({
                  ...levels,
                  footerLines: e.target.value.split("\n"),
                })
              }
            />
          </label>
          <p role="status">
            {saveStatus || (dirty ? "Unpublished changes" : "")}
          </p>
        </section>
        <section className="card board-panel">
          <h2>Live preview</h2>
          <div className="ladder-preview">
            <h3>{levels.heroTitle}</h3>
            {keys.map((key, i) => (
              <div key={key}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <section>
                  <h4>{levels[key + "Title"]}</h4>
                  <ul>
                    {(levels[key + "Bullets"] || []).map(
                      (line: string, j: number) => (
                        <li key={j}>{line}</li>
                      ),
                    )}
                  </ul>
                </section>
              </div>
            ))}
            {(levels.footerLines || []).map((line: string, i: number) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
