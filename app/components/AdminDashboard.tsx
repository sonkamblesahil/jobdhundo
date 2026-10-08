"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  Plus,
  Trash2,
  Search,
  ExternalLink,
  ArrowLeft,
  Check,
  Save,
  Eye,
  Edit3,
  MoveUp,
  MoveDown,
  X,
  MapPin,
  Clock3,
  Send,
  Layers,
  Sparkles,
  Database,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import type { JobItem, OverviewItem, SectionItem } from "../../lib/jobs-store";

const CATEGORIES = [
  "Freshers",
  "Internships",
  "Remote",
  "Experienced",
  "Trainee",
  "Hackathons",
];

const OVERVIEW_PRESETS = [
  "Company",
  "Program",
  "Job category",
  "Program duration",
  "Employment type",
  "Work model",
  "Locations",
  "Eligible candidates",
  "Education",
  "Preferred background",
  "Programming skills",
  "Work environment",
];

const SECTION_TEMPLATES: { heading: string; paragraphs: string[]; bullets?: string[] }[] = [
  {
    heading: "About the Opportunity",
    paragraphs: [
      "This program offers early-career professionals real-world experience working on modern systems with experienced teammates.",
    ],
  },
  {
    heading: "Key Responsibilities",
    paragraphs: [
      "Associates collaborate with engineering and product teams to deliver scalable solutions.",
    ],
    bullets: [
      "Write clean, readable, and well-tested code",
      "Participate in sprint planning and technical discussions",
      "Support testing, automated validation, and debugging",
      "Collaborate across multidisciplinary teams",
    ],
  },
  {
    heading: "Eligibility & Requirements",
    paragraphs: [
      "Candidates should have completed a Bachelor's or Master's degree in Computer Science, IT, Engineering, or a related discipline.",
    ],
    bullets: [
      "Strong fundamentals in data structures and programming",
      "Eager to learn modern tools and software workflows",
      "Good communication and collaborative problem-solving skills",
    ],
  },
  {
    heading: "Who Can Apply?",
    paragraphs: [
      "This role is ideal for self-driven individuals who are eager to build technology and gain enterprise exposure.",
    ],
    bullets: [
      "Graduates from recent batches",
      "Enthusiastic about software development and learning",
    ],
  },
];

function getBlankJob(): JobItem {
  const today = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return {
    id: "",
    slug: "",
    title: "",
    company: "",
    logoUrl: "",
    category: "Freshers",
    location: "Bengaluru · Hybrid",
    type: "Full-time · Hybrid",
    date: today,
    excerpt: "",
    overview: [
      { label: "Company", value: "" },
      { label: "Program", value: "" },
      { label: "Duration", value: "12 Months" },
      { label: "Work model", value: "Hybrid" },
      { label: "Locations", value: "" },
      { label: "Education", value: "Bachelor's or Master's degree" },
    ],
    sections: [
      {
        heading: "About the Program",
        paragraphs: ["Describe the role, team culture, and learning goals."],
      },
      {
        heading: "Key Responsibilities",
        paragraphs: ["Explain what the candidate will be doing day-to-day."],
        bullets: [
          "Write clean, maintainable code",
          "Participate in sprint planning and team reviews",
        ],
      },
      {
        heading: "Eligibility Criteria",
        paragraphs: ["Specify educational requirements, batch years, and skills."],
      },
    ],
    applyUrl: "https://",
    status: "Published",
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const [rows, setRows] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // View state: 'list' | 'editor'
  const [view, setView] = useState<"list" | "editor">("list");
  // Editor mode: 'edit' (interactive inputs) | 'preview' (exact public view)
  const [editorMode, setEditorMode] = useState<"edit" | "preview">("edit");
  const [currentJob, setCurrentJob] = useState<JobItem>(getBlankJob());
  const [isNew, setIsNew] = useState(false);

  const [dbStatus, setDbStatus] = useState<{
    configured?: boolean;
    connected?: boolean;
    database?: string;
    collections?: string[];
    help?: string;
    isIpBlocked?: boolean;
    loading?: boolean;
  }>({ loading: true });

  const checkDbStatus = async () => {
    setDbStatus((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch("/api/admin/db-status");
      const data = await res.json();
      setDbStatus(data);
    } catch {
      setDbStatus({ connected: false, help: "Could not fetch database status." });
    }
  };

  const loadJobs = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/jobs");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load jobs.");
      setRows(data.jobs || []);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
    checkDbStatus();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  // Open In-Context Editor for adding a new job
  const handleAddNew = () => {
    setCurrentJob(getBlankJob());
    setIsNew(true);
    setEditorMode("edit");
    setError("");
    setView("editor");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Open In-Context Editor for an existing job
  const handleEdit = (job: JobItem) => {
    // Deep clone to prevent direct state mutation
    setCurrentJob(JSON.parse(JSON.stringify(job)));
    setIsNew(false);
    setEditorMode("edit");
    setError("");
    setView("editor");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Save the job currently in the In-Context Editor
  const handleSave = async () => {
    if (!currentJob.title.trim()) {
      setError("Please provide a Job Title.");
      return;
    }
    if (!currentJob.company.trim()) {
      setError("Please provide a Company Name.");
      return;
    }
    if (!currentJob.location.trim()) {
      setError("Please provide a Location.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const url = isNew ? "/api/jobs" : `/api/jobs/${currentJob.id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentJob),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save listing.");
      }

      showToast(isNew ? "New listing created and published!" : "Listing updated successfully!");
      if (isNew && data.job) {
        setCurrentJob(data.job);
        setIsNew(false);
      }
      await loadJobs();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  // Delete a job
  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}" permanently?`)) return;

    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete listing.");
      setRows((prev) => prev.filter((j) => j.id !== id));
      showToast(`Listing "${title}" deleted.`);
      if (view === "editor" && currentJob.id === id) {
        setView("list");
      }
    } catch (e) {
      setError((e as Error).message);
    }
  };

  // Filtered rows for the list view
  const visibleRows = useMemo(() => {
    return rows.filter((job) => {
      const matchesSearch = `${job.title} ${job.company} ${job.location}`
        .toLowerCase()
        .includes(search.toLowerCase());
      if (!matchesSearch) return false;

      if (statusFilter === "All") return true;
      if (statusFilter === "Published") return job.status === "Published";
      if (statusFilter === "Draft") return job.status === "Draft";
      return job.category === statusFilter;
    });
  }, [rows, search, statusFilter]);

  // --- In-Context Editor Helper Handlers ---
  const updateField = <K extends keyof JobItem>(key: K, value: JobItem[K]) => {
    setCurrentJob((prev) => {
      const next = { ...prev, [key]: value };
      // Auto-generate slug when title changes if it's a new job or user hasn't modified slug
      if (key === "title" && isNew) {
        next.slug = (value as string)
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, "")
          .replace(/[\s_-]+/g, "-")
          .replace(/^-+|-+$/g, "");
      }
      return next;
    });
  };

  // Overview Table helpers
  const handleOverviewChange = (index: number, key: "label" | "value", value: string) => {
    const updated = [...(currentJob.overview || [])];
    updated[index] = { ...updated[index], [key]: value };
    updateField("overview", updated);
  };

  const handleAddOverviewRow = (label = "", value = "") => {
    const updated = [...(currentJob.overview || []), { label, value }];
    updateField("overview", updated);
  };

  const handleRemoveOverviewRow = (index: number) => {
    const updated = (currentJob.overview || []).filter((_, i) => i !== index);
    updateField("overview", updated);
  };

  // Sections helpers
  const handleAddSection = (template?: typeof SECTION_TEMPLATES[0]) => {
    const newSection: SectionItem = template
      ? { heading: template.heading, paragraphs: [...template.paragraphs], bullets: template.bullets ? [...template.bullets] : [] }
      : { heading: "New Section", paragraphs: ["Enter section details here..."], bullets: [] };
    const updated = [...(currentJob.sections || []), newSection];
    updateField("sections", updated);
  };

  const handleRemoveSection = (sectionIndex: number) => {
    const updated = (currentJob.sections || []).filter((_, i) => i !== sectionIndex);
    updateField("sections", updated);
  };

  const handleMoveSection = (sectionIndex: number, direction: "up" | "down") => {
    const list = [...(currentJob.sections || [])];
    const targetIndex = direction === "up" ? sectionIndex - 1 : sectionIndex + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const [moved] = list.splice(sectionIndex, 1);
    list.splice(targetIndex, 0, moved);
    updateField("sections", list);
  };

  const handleSectionHeadingChange = (sectionIndex: number, heading: string) => {
    const updated = [...(currentJob.sections || [])];
    updated[sectionIndex] = { ...updated[sectionIndex], heading };
    updateField("sections", updated);
  };

  const handleParagraphChange = (sectionIndex: number, pIndex: number, text: string) => {
    const updated = [...(currentJob.sections || [])];
    const paragraphs = [...updated[sectionIndex].paragraphs];
    paragraphs[pIndex] = text;
    updated[sectionIndex] = { ...updated[sectionIndex], paragraphs };
    updateField("sections", updated);
  };

  const handleAddParagraph = (sectionIndex: number) => {
    const updated = [...(currentJob.sections || [])];
    const paragraphs = [...(updated[sectionIndex].paragraphs || []), ""];
    updated[sectionIndex] = { ...updated[sectionIndex], paragraphs };
    updateField("sections", updated);
  };

  const handleRemoveParagraph = (sectionIndex: number, pIndex: number) => {
    const updated = [...(currentJob.sections || [])];
    const paragraphs = updated[sectionIndex].paragraphs.filter((_, i) => i !== pIndex);
    updated[sectionIndex] = { ...updated[sectionIndex], paragraphs };
    updateField("sections", updated);
  };

  const handleBulletChange = (sectionIndex: number, bIndex: number, text: string) => {
    const updated = [...(currentJob.sections || [])];
    const bullets = [...(updated[sectionIndex].bullets || [])];
    bullets[bIndex] = text;
    updated[sectionIndex] = { ...updated[sectionIndex], bullets };
    updateField("sections", updated);
  };

  const handleAddBullet = (sectionIndex: number) => {
    const updated = [...(currentJob.sections || [])];
    const bullets = [...(updated[sectionIndex].bullets || []), ""];
    updated[sectionIndex] = { ...updated[sectionIndex], bullets };
    updateField("sections", updated);
  };

  const handleRemoveBullet = (sectionIndex: number, bIndex: number) => {
    const updated = [...(currentJob.sections || [])];
    const bullets = (updated[sectionIndex].bullets || []).filter((_, i) => i !== bIndex);
    updated[sectionIndex] = { ...updated[sectionIndex], bullets };
    updateField("sections", updated);
  };

  // --- RENDER IN-CONTEXT FRONTEND EDITOR VIEW ---
  if (view === "editor") {
    return (
      <div className="editor-screen">
        {/* Sticky Control Bar */}
        <header className="editor-topbar">
          <div className="editor-topbar-left">
            <button
              type="button"
              className="editor-back-btn"
              onClick={() => {
                if (confirm("Return to listings list? Any unsaved edits will be discarded.")) {
                  setView("list");
                }
              }}
            >
              <ArrowLeft size={16} /> Back to Listings
            </button>
            <span className={`editor-status-badge ${currentJob.status.toLowerCase()}`}>
              {currentJob.status.toUpperCase()}
            </span>
            <div className="editor-mode-toggle">
              <button
                type="button"
                className={editorMode === "edit" ? "active" : ""}
                onClick={() => setEditorMode("edit")}
              >
                <Edit3 size={14} style={{ display: "inline", marginRight: 5 }} />
                In-Context Editor
              </button>
              <button
                type="button"
                className={editorMode === "preview" ? "active" : ""}
                onClick={() => setEditorMode("preview")}
              >
                <Eye size={14} style={{ display: "inline", marginRight: 5 }} />
                Public Preview
              </button>
            </div>
          </div>

          <div className="editor-topbar-right">
            {toastMessage && (
              <div className="editor-toast">
                <Check size={16} /> {toastMessage}
              </div>
            )}

            {currentJob.slug && (
              <a
                href={`/jobs/${currentJob.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="editor-view-live-btn"
              >
                <ExternalLink size={14} /> View on Site
              </a>
            )}

            <button
              type="button"
              className="editor-save-btn"
              onClick={handleSave}
              disabled={saving}
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Listing"}
            </button>
          </div>
        </header>

        {error && (
          <div style={{ maxWidth: 1240, margin: "20px auto 0", padding: "0 32px" }}>
            <div className="admin-error">{error}</div>
          </div>
        )}

        {/* =========================================================================
            IN-CONTEXT EDITING MODE: EXACT FRONTEND PAGE LAYOUT WITH FILL-IN-THE-BLANKS
           ========================================================================= */}
        {editorMode === "edit" ? (
          <div className="editor-canvas">
            <div className="detail-layout">
              {/* Left Column: Article Body */}
              <article className="detail-article">
                {/* Category & Employment Type row */}
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 14 }}>
                  <div className="editor-editable-tag">
                    <span>CATEGORY:</span>
                    <select
                      value={currentJob.category}
                      onChange={(e) => updateField("category", e.target.value)}
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="editor-editable-tag">
                    <span>TYPE:</span>
                    <input
                      value={currentJob.type}
                      onChange={(e) => updateField("type", e.target.value)}
                      placeholder="e.g. Full-time · Hybrid"
                      style={{ width: 140 }}
                    />
                  </div>

                  <div className="editor-editable-tag">
                    <span>STATUS:</span>
                    <select
                      value={currentJob.status}
                      onChange={(e) =>
                        updateField("status", e.target.value as "Published" | "Draft")
                      }
                    >
                      <option value="Published">Published (Live)</option>
                      <option value="Draft">Draft (Hidden)</option>
                    </select>
                  </div>
                </div>

                {/* Job Title (Page H1) */}
                <input
                  type="text"
                  className="editor-title-input"
                  placeholder="Enter Job Title (e.g. Apprentice Software Engineer)"
                  value={currentJob.title}
                  onChange={(e) => updateField("title", e.target.value)}
                />

                {/* URL Slug helper */}
                <div className="editor-slug-bar">
                  <strong>URL Slug:</strong>
                  <code>/jobs/</code>
                  <input
                    type="text"
                    value={currentJob.slug}
                    onChange={(e) => updateField("slug", e.target.value)}
                    placeholder="custom-slug"
                  />
                  <button
                    type="button"
                    style={{ fontSize: 11, textDecoration: "underline", color: "var(--muted)" }}
                    onClick={() =>
                      updateField(
                        "slug",
                        currentJob.title
                          .toLowerCase()
                          .trim()
                          .replace(/[^\w\s-]/g, "")
                          .replace(/[\s_-]+/g, "-")
                          .replace(/^-+|-+$/g, "")
                      )
                    }
                  >
                    Regenerate from title
                  </button>
                </div>

                {/* Byline / Company / Date row */}
                <div className="editor-byline-inputs">
                  <label>
                    <b>Company Name:</b>
                    <input
                      type="text"
                      placeholder="e.g. American Express"
                      value={currentJob.company}
                      onChange={(e) => updateField("company", e.target.value)}
                    />
                  </label>

                  <label>
                    <b>Company Logo URL:</b>
                    <input
                      type="url"
                      placeholder="https://example.com/company-logo.png"
                      value={currentJob.logoUrl || ""}
                      onChange={(e) => updateField("logoUrl", e.target.value)}
                    />
                  </label>

                  <label>
                    <b>Location:</b>
                    <input
                      type="text"
                      placeholder="e.g. Bengaluru, Gurugram, Chennai"
                      value={currentJob.location}
                      onChange={(e) => updateField("location", e.target.value)}
                    />
                  </label>

                  <label>
                    <b>Published Date:</b>
                    <input
                      type="text"
                      placeholder="e.g. October 7, 2026"
                      value={currentJob.date}
                      onChange={(e) => updateField("date", e.target.value)}
                    />
                  </label>
                </div>

                {/* Lead Paragraph / Excerpt */}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", display: "block" }}>
                    LEAD SUMMARY / EXCERPT (Shown at top of page and in job cards)
                  </label>
                  <textarea
                    className="editor-lead-textarea"
                    placeholder="A structured technology apprenticeship for graduates who want hands-on experience with software, APIs, testing and modern enterprise systems..."
                    value={currentJob.excerpt}
                    onChange={(e) => updateField("excerpt", e.target.value)}
                  />
                </div>

                {/* In this article TOC (auto-preview) */}
                {currentJob.sections && currentJob.sections.length > 0 && (
                  <div className="toc">
                    <div className="toc-header">
                      <b>In this article (auto-generated from sections below)</b>
                      <span>{currentJob.sections.length} Sections</span>
                    </div>
                    <ol>
                      {currentJob.sections.map((section, idx) => (
                        <li key={idx}>
                          <span>
                            {idx + 1}. {section.heading || "Untitled Section"}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Job Overview Table (Key-Value) */}
                <div className="editor-overview-wrap">
                  <div className="editor-overview-head">
                    <div>
                      <h2>Job overview table</h2>
                      <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
                        Fill in the key specifications. Visitors see these as a clean high-level summary.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="editor-add-row-btn"
                      onClick={() => handleAddOverviewRow()}
                    >
                      <Plus size={14} /> Add Row
                    </button>
                  </div>

                  <div className="editor-overview-table">
                    {currentJob.overview?.map((row, idx) => (
                      <div className="editor-overview-row" key={idx}>
                        <input
                          type="text"
                          placeholder="Field Label (e.g. Program duration)"
                          value={row.label}
                          onChange={(e) => handleOverviewChange(idx, "label", e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder="Value (e.g. 12 Months)"
                          value={row.value}
                          onChange={(e) => handleOverviewChange(idx, "value", e.target.value)}
                        />
                        <button
                          type="button"
                          className="editor-row-del-btn"
                          onClick={() => handleRemoveOverviewRow(idx)}
                          aria-label="Remove row"
                          title="Remove row"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Preset Buttons for common fields */}
                  <div className="editor-presets-bar">
                    <span>Quick Add Field:</span>
                    {OVERVIEW_PRESETS.map((preset) => (
                      <button
                        type="button"
                        key={preset}
                        className="editor-preset-pill"
                        onClick={() => handleAddOverviewRow(preset, "")}
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Article Content Sections */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <h2 style={{ fontFamily: "Space Grotesk", fontSize: 26, margin: "24px 0 12px" }}>
                      Detailed article sections
                    </h2>
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>
                      Add paragraphs and checklist bullet points
                    </span>
                  </div>

                  <div className="editor-sections-container">
                    {currentJob.sections?.map((section, sIdx) => (
                      <div className="editor-section-card" key={sIdx}>
                        {/* Section Header */}
                        <div className="editor-section-header">
                          <input
                            type="text"
                            className="editor-section-heading-input"
                            value={section.heading}
                            placeholder="Section Heading (e.g. Key Responsibilities)"
                            onChange={(e) => handleSectionHeadingChange(sIdx, e.target.value)}
                          />

                          <div className="editor-section-actions">
                            <button
                              type="button"
                              className="editor-action-btn"
                              disabled={sIdx === 0}
                              onClick={() => handleMoveSection(sIdx, "up")}
                              title="Move Up"
                            >
                              <MoveUp size={13} />
                            </button>
                            <button
                              type="button"
                              className="editor-action-btn"
                              disabled={sIdx === (currentJob.sections?.length || 0) - 1}
                              onClick={() => handleMoveSection(sIdx, "down")}
                              title="Move Down"
                            >
                              <MoveDown size={13} />
                            </button>
                            <button
                              type="button"
                              className="editor-action-btn danger"
                              onClick={() => handleRemoveSection(sIdx)}
                              title="Delete Section"
                            >
                              <Trash2 size={13} /> Remove
                            </button>
                          </div>
                        </div>

                        {/* Paragraphs */}
                        <div className="editor-paragraphs-list">
                          <label style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                            Paragraphs:
                          </label>
                          {section.paragraphs?.map((p, pIdx) => (
                            <div className="editor-paragraph-item" key={pIdx}>
                              <textarea
                                value={p}
                                placeholder={`Paragraph ${pIdx + 1}...`}
                                onChange={(e) => handleParagraphChange(sIdx, pIdx, e.target.value)}
                              />
                              <button
                                type="button"
                                className="editor-row-del-btn"
                                onClick={() => handleRemoveParagraph(sIdx, pIdx)}
                                title="Remove paragraph"
                              >
                                <X size={15} />
                              </button>
                            </div>
                          ))}

                          <button
                            type="button"
                            className="editor-add-row-btn"
                            onClick={() => handleAddParagraph(sIdx)}
                            style={{ alignSelf: "flex-start" }}
                          >
                            <Plus size={13} /> Add Paragraph
                          </button>
                        </div>

                        {/* Bullets / Checklist */}
                        <div className="editor-bullets-block">
                          <h4>Key Bullet Points / Requirements:</h4>
                          <div className="editor-bullets-list">
                            {section.bullets?.map((bullet, bIdx) => (
                              <div className="editor-bullet-item" key={bIdx}>
                                <Check size={16} />
                                <input
                                  type="text"
                                  placeholder={`Bullet item ${bIdx + 1}...`}
                                  value={bullet}
                                  onChange={(e) => handleBulletChange(sIdx, bIdx, e.target.value)}
                                />
                                <button
                                  type="button"
                                  className="editor-row-del-btn"
                                  onClick={() => handleRemoveBullet(sIdx, bIdx)}
                                  title="Remove bullet"
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            ))}

                            <button
                              type="button"
                              className="editor-add-row-btn"
                              onClick={() => handleAddBullet(sIdx)}
                              style={{ alignSelf: "flex-start", marginTop: 8 }}
                            >
                              <Plus size={13} /> Add Bullet Point
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add New Section area */}
                  <div className="editor-add-section-wrap">
                    <Sparkles size={24} style={{ color: "var(--red)", marginBottom: 8 }} />
                    <h3>Need another section in the article?</h3>
                    <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 16px" }}>
                      Choose a pre-formatted template or create a custom section with one click:
                    </p>
                    <div className="editor-templates-row">
                      <button
                        type="button"
                        className="editor-template-btn"
                        onClick={() => handleAddSection()}
                      >
                        <Plus size={13} /> Custom Blank Section
                      </button>
                      {SECTION_TEMPLATES.map((tmpl) => (
                        <button
                          type="button"
                          key={tmpl.heading}
                          className="editor-template-btn"
                          onClick={() => handleAddSection(tmpl)}
                        >
                          + {tmpl.heading}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Apply Box (Yellow Banner) */}
                <div className="editor-apply-box">
                  <p className="eyebrow">APPLICATION BANNER (CTA)</p>
                  <h3>Ready for the next step?</h3>
                  <label>Official Application URL (Link where candidates submit applications):</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="url"
                      placeholder="https://company.com/careers/job-123"
                      value={currentJob.applyUrl}
                      onChange={(e) => updateField("applyUrl", e.target.value)}
                    />
                    {currentJob.applyUrl && currentJob.applyUrl.startsWith("http") && (
                      <a
                        href={currentJob.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editor-view-live-btn"
                        style={{ background: "var(--ink)", color: "#fff", flexShrink: 0 }}
                      >
                        <ExternalLink size={14} /> Test Link
                      </a>
                    )}
                  </div>
                </div>
              </article>

              {/* Right Column: Quick Facts & Sidebar Preview */}
              <aside className="detail-sidebar" style={{ paddingTop: 0 }}>
                <div className="editor-facts-box">
                  <h4>Quick Facts Sidebar</h4>
                  <div className="editor-fact-field">
                    <label>Location</label>
                    <input
                      type="text"
                      value={currentJob.location}
                      onChange={(e) => updateField("location", e.target.value)}
                      placeholder="Bengaluru, Gurugram, Chennai"
                    />
                  </div>
                  <div className="editor-fact-field">
                    <label>Employment Type</label>
                    <input
                      type="text"
                      value={currentJob.type}
                      onChange={(e) => updateField("type", e.target.value)}
                      placeholder="Full-time · Hybrid"
                    />
                  </div>
                  <div className="editor-fact-field">
                    <label>Category</label>
                    <select
                      value={currentJob.category}
                      onChange={(e) => updateField("category", e.target.value)}
                      style={{ width: "100%", padding: 8, border: "1px solid #dedcd3" }}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="editor-fact-field">
                    <label>Apply URL</label>
                    <input
                      type="text"
                      value={currentJob.applyUrl}
                      onChange={(e) => updateField("applyUrl", e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="side-panel follow-panel">
                  <p className="eyebrow">OPERATOR TIP</p>
                  <h3>Live Data Entry</h3>
                  <p>
                    Everything you type into these boxes saves directly into the database. Click{" "}
                    <b>Save Listing</b> above when ready.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        ) : (
          /* =========================================================================
              EXACT PUBLIC PREVIEW MODE: SHOWS HOW THE PUBLIC SEES THE RENDERED PAGE
             ========================================================================= */
          <div className="editor-canvas" style={{ background: "#fbfaf7" }}>
            <div className="detail-layout">
              <article className="detail-article">
                <div className="detail-tags">
                  <span>{currentJob.category.toUpperCase()}</span>
                  <span>{currentJob.type.toUpperCase()}</span>
                </div>
                <h1>{currentJob.title || "Untitled Job Listing"}</h1>
                <div className="detail-byline">
                  <span>By <b>Sahil Sonkamble</b></span>
                  <span>•</span>
                  <span>Published on: {currentJob.date}</span>
                </div>
                <p className="detail-lead">{currentJob.excerpt}</p>

                {currentJob.sections && currentJob.sections.length > 0 && (
                  <div className="toc">
                    <div className="toc-header">
                      <b>In this article</b>
                      <span>Outline</span>
                    </div>
                    <ol>
                      {currentJob.sections.map((section, index) => (
                        <li key={index}>
                          <a href={`#preview-section-${index}`}>
                            {index + 1}. {section.heading}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {currentJob.overview && currentJob.overview.length > 0 && (
                  <section id="overview">
                    <h2>Job overview</h2>
                    <div className="overview-table">
                      {currentJob.overview.map((row, idx) => (
                        <div className="overview-row" key={idx}>
                          <b>{row.label}</b>
                          <span>{row.value}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {currentJob.sections &&
                  currentJob.sections.map((section, index) => (
                    <section
                      id={`preview-section-${index}`}
                      className="detail-section"
                      key={index}
                    >
                      <h2>{section.heading}</h2>
                      {section.paragraphs?.map((p, pIdx) => (
                        <p key={pIdx}>{p}</p>
                      ))}
                      {section.bullets && section.bullets.length > 0 && (
                        <ul>
                          {section.bullets.map((b, bIdx) => (
                            <li key={bIdx}>
                              <Check size={16} />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}

                <div className="apply-box">
                  <div>
                    <p className="eyebrow">READY FOR THE NEXT STEP?</p>
                    <h2>Take a closer look at this opportunity.</h2>
                    <p>
                      Check the latest opening details and application requirements on the company
                      careers page.
                    </p>
                  </div>
                  <a
                    href={currentJob.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Apply now ↗
                  </a>
                </div>
              </article>

              <aside className="detail-sidebar">
                <div className="quick-facts">
                  <p className="eyebrow">QUICK FACTS</p>
                  <div>
                    <MapPin size={17} />
                    <span>{currentJob.location}</span>
                  </div>
                  <div>
                    <Clock3 size={17} />
                    <span>{currentJob.type}</span>
                  </div>
                  <div>
                    <Check size={17} />
                    <span>{currentJob.category} opportunity</span>
                  </div>
                  <a
                    href={currentJob.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View application ↗
                  </a>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- RENDER DEFAULT LISTINGS TABLE / DASHBOARD VIEW ---
  return (
    <main className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <a className="brand" href="/">
          <span className="brand-name">{"{ JobDhundo.com }"}</span>
        </a>
        <div className="admin-user">
          <div className="avatar">AD</div>
          <div>
            <b>Administrator</b>
            <span>Content & Data Entry</span>
          </div>
        </div>
        <nav>
          <a className="selected" href="/admin">
            <LayoutDashboard size={18} /> Overview
          </a>
          <a href="#jobs">
            <BriefcaseBusiness size={18} /> Listings <span>{rows.length}</span>
          </a>
        </nav>
        <button
          type="button"
          className="admin-logout"
          onClick={handleLogout}
          style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
        >
          <LogOut size={18} /> Sign Out
        </button>
      </aside>

      {/* Main Content Area */}
      <section className="admin-content">
        <div className="admin-topbar">
          <div>
            <p className="eyebrow">ADMIN PORTAL / OPPORTUNITIES</p>
            <h1>Manage Job Listings</h1>
          </div>
          <button
            type="button"
            className="primary-button"
            onClick={handleAddNew}
          >
            <Plus size={18} /> Add New Listing
          </button>
        </div>

        {error && <div className="admin-error">{error}</div>}
        {toastMessage && (
          <div className="editor-toast" style={{ marginBottom: 20 }}>
            <Check size={16} /> {toastMessage}
          </div>
        )}

        {/* Database Status Card */}
        <div
          style={{
            background: dbStatus.connected ? "#f0fdf4" : "#fffbeb",
            border: `1px solid ${dbStatus.connected ? "#bbf7d0" : "#fde68a"}`,
            borderRadius: 6,
            padding: "16px 20px",
            marginBottom: 24,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: dbStatus.connected ? "#dcfce7" : "#fef3c7",
                color: dbStatus.connected ? "#16a34a" : "#d97706",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Database size={20} />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <strong style={{ fontSize: 15, color: "#191919" }}>
                  {dbStatus.loading
                    ? "Checking MongoDB Atlas Status..."
                    : dbStatus.connected
                    ? `MongoDB Atlas: Connected (DB: ${dbStatus.database || "jobdhundo"})`
                    : "MongoDB Atlas: IP Access List Setup Required"}
                </strong>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: 12,
                    background: dbStatus.connected ? "#22c55e" : "#f59e0b",
                    color: "#fff",
                  }}
                >
                  {dbStatus.connected ? "ACTIVE" : "PENDING NETWORK ACCESS"}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "#4b5563", lineHeight: 1.5 }}>
                {dbStatus.connected ? (
                  <span>
                    Database <b>{dbStatus.database}</b> is connected with collection <b>jobs</b> active. Any listings created here are synced to your MongoDB Atlas cluster.
                  </span>
                ) : dbStatus.isIpBlocked ? (
                  <span>
                    Atlas received the connection but rejected it because the IP is not in your Atlas whitelist (<b>SSL alert 80</b>). To fix:
                    <br />
                    1. Open <b>cloud.mongodb.com</b> &rarr; Click <b>Network Access</b> on the left.
                    <br />
                    2. Click <b>+ Add IP Address</b> &rarr; Click <b>Allow Access from Anywhere (0.0.0.0/0)</b> &rarr; <b>Confirm</b>.
                    <br />
                    3. Click <b>Test Connection</b> on the right to verify.
                  </span>
                ) : (
                  dbStatus.help || "Connecting to cluster..."
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={checkDbStatus}
            disabled={dbStatus.loading}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              background: "#fff",
              border: "1px solid #d1d5db",
              borderRadius: 4,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <RefreshCw size={14} />
            {dbStatus.loading ? "Checking..." : "Test Connection"}
          </button>
        </div>

        {/* Stats */}
        <div className="stat-grid">
          <div className="stat-card">
            <span>Published Listings</span>
            <strong>{rows.filter((r) => r.status === "Published").length}</strong>
            <small className="positive">Live for job seekers</small>
          </div>
          <div className="stat-card">
            <span>Total Roles Managed</span>
            <strong>{rows.length}</strong>
            <small>Stored in MongoDB & Local Store</small>
          </div>
          <div className="stat-card">
            <span>Draft Listings</span>
            <strong>{rows.filter((r) => r.status === "Draft").length}</strong>
            <small>Hidden from public visitors</small>
          </div>
        </div>

        {/* Listings Table Wrap */}
        <div className="admin-table-wrap" id="jobs">
          <div className="table-header">
            <div>
              <h2>Job Listings</h2>
              <p>Click "Edit (Page View)" to modify any job directly on its frontend page layout.</p>
            </div>
            <div className="table-tools">
              <label>
                <Search size={16} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search listings..."
                />
              </label>
            </div>
          </div>

          {/* Category & Status Filter Chips */}
          <div className="admin-filter-bar">
            {["All", "Published", "Draft", ...CATEGORIES].map((filter) => (
              <button
                key={filter}
                type="button"
                className={statusFilter === filter ? "active" : ""}
                onClick={() => setStatusFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <table>
            <thead>
              <tr>
                <th>Listing</th>
                <th>Category</th>
                <th>Status</th>
                <th>Published Date</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: 36 }}>
                    Loading listings...
                  </td>
                </tr>
              ) : visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: 36, color: "var(--muted)" }}>
                    No listings match the filter or search query.
                  </td>
                </tr>
              ) : (
                visibleRows.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <b>{job.title}</b>
                      <span>
                        {job.company} · {job.location}
                      </span>
                    </td>
                    <td>{job.category}</td>
                    <td>
                      <span className={`status ${job.status.toLowerCase()}`}>
                        {job.status}
                      </span>
                    </td>
                    <td>{job.date}</td>
                    <td>
                      <div className="row-actions" style={{ justifyContent: "flex-end" }}>
                        <button
                          type="button"
                          className="action-pill-edit"
                          onClick={() => handleEdit(job)}
                          title="Open live frontend editor"
                        >
                          <Edit3 size={13} /> Edit (Page View)
                        </button>
                        <a
                          href={`/jobs/${job.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="action-pill-view"
                          title="View on public site"
                        >
                          <ExternalLink size={13} /> View
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(job.id, job.title)}
                          aria-label="Delete listing"
                          title="Delete listing"
                          style={{ color: "var(--muted)" }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
