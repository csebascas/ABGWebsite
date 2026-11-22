"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { BoardHead } from "@/components/admin/board/Board";
import { WorkspaceCard } from "@/components/workspace/WorkspaceUI";
import { isAdmin } from "@/lib/admin";

export default function HeroAdmin() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [content, setContent] = useState<any>(null);
  const [formData, setFormData] = useState({
    mainTitle: "",
    subTitle: "",
    thirdTitle: "",
    description: "",
    primaryButtonText: "",
    primaryButtonLink: "",
    secondaryButtonText: "",
    secondaryButtonLink: "",
    backgroundImage: "",
  });

  // Check authentication
  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      redirect("/auth/signin");
    }
    if (!isAdmin(session?.user)) {
      redirect("/auth/unauthorized");
    }
  }, [session, status]);

  // Load content
  useEffect(() => {
    if (session?.user) {
      loadContent();
    }
  }, [session]);

  const loadContent = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/hero");
      const data = await res.json();
      if (data && !data.error) {
        setContent(data);
        setFormData(data);
      }
    } catch (error) {
      console.error("Error loading hero content:", error);
      setMessage("Error loading content");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await res.json();
      if (res.ok) {
        setContent(result);
        setFormData(result);
        setMessage("Hero content saved successfully!");
      } else {
        setMessage(result.error || "Error saving content");
      }
    } catch (error) {
      console.error("Error saving content:", error);
      setMessage("Error saving content");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#00274c]"></div>
      </div>
    );
  }

  const fields: { key: keyof typeof formData; label: string }[] = [
    { key: "mainTitle", label: "Main title" },
    { key: "subTitle", label: "Subtitle" },
    { key: "thirdTitle", label: "Third title" },
    { key: "description", label: "Lead line" },
    { key: "primaryButtonText", label: "Primary button" },
    { key: "primaryButtonLink", label: "Primary link" },
    { key: "secondaryButtonText", label: "Secondary button" },
    { key: "secondaryButtonLink", label: "Secondary link" },
    { key: "backgroundImage", label: "Background image URL" },
  ];
  const dirty = fields.some(
    ({ key }) => (content?.[key] || "") !== (formData[key] || ""),
  );
  return (
    <>
      <BoardHead title="Hero" sub="The top of the homepage.">
        <div className="board-step-controls">
          <button disabled={!dirty || saving} onClick={handleSave}>
            {saving ? "Publishing…" : "Publish"}
          </button>
        </div>
      </BoardHead>
      <div className="board-split">
        <WorkspaceCard
          title="Hero content"
          className="board-panel card level-form"
        >
          {fields.map(({ key, label }) => (
            <label key={key}>
              {label}
              {key === "description" ? (
                <textarea
                  rows={4}
                  value={formData[key] || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, [key]: e.target.value })
                  }
                />
              ) : (
                <input
                  value={formData[key] || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, [key]: e.target.value })
                  }
                />
              )}
            </label>
          ))}
          <p role="status">{message}</p>
        </WorkspaceCard>
        <WorkspaceCard title="Live preview" className="board-panel card">
          <div className="hero-board-preview">
            {[formData.mainTitle, formData.subTitle, formData.thirdTitle].map(
              (line, i) => (
                <strong key={i}>{line}</strong>
              ),
            )}
            <p>{formData.description}</p>
            <div>
              {[formData.primaryButtonText, formData.secondaryButtonText]
                .filter(Boolean)
                .map((text, i) => (
                  <span key={i}>{text}</span>
                ))}
            </div>
          </div>
        </WorkspaceCard>
      </div>
    </>
  );
}
