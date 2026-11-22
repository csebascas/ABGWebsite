"use client";
import { useEffect, useState } from "react";

export default function SeasonalTheme() {
  const [enabled, setEnabled] = useState(false);
  const [pending, setPending] = useState(true);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fetch("/api/theme")
      .then(async (r) => {
        if (!r.ok) throw new Error();
        setEnabled(Boolean((await r.json()).f1_2026_fall));
        setReady(true);
      })
      .catch(() => setMessage("Unable to load theme."))
      .finally(() => setPending(false));
  }, []);
  async function save(next: boolean) {
    setPending(true);
    setMessage("");
    try {
      const r = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "theme_f1_2026_fall",
          value: String(next),
        }),
      });
      if (!r.ok) throw new Error();
      setEnabled(next);
      setMessage("Theme saved.");
    } catch {
      setMessage("Unable to save the theme. Please try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <div className="vh">
        <div>
          <h1>Seasonal theme</h1>
          <p>Manage the theme on the public website.</p>
        </div>
      </div>
      <div className="board-split">
        <section className="card board-panel">
          <h2>Seasonal layer</h2>
          <p>Fall 2026 · Formula 1</p>
          <label>
            <input
              type="checkbox"
              checked={enabled}
              disabled={pending || !ready}
              onChange={(e) => save(e.target.checked)}
            />{" "}
            Enable the Formula 1 theme
          </label>
          <p role="status">{message}</p>
        </section>
        <section className="card board-panel">
          <h2>Public site preview</h2>
          <div
            className={"theme-sample" + (enabled && ready ? " theme-on" : "")}
          >
            <img
              src="/redesign/assets/bc14532279f6ddb3.png"
              alt="AI Business Group"
            />
            <strong>
              {ready
                ? enabled
                  ? "Fall 2026 · Formula 1"
                  : "Standard theme"
                : "Loading theme…"}
            </strong>
          </div>
          <a className="board-link" href="/" target="_blank" rel="noreferrer">
            View public site ↗
          </a>
        </section>
      </div>
    </>
  );
}
