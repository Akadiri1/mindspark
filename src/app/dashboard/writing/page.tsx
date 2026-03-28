"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  PenTool, Plus, Clock, Keyboard, ClipboardPaste, Type,
  FileText, Trash2, Send, Save, ChevronLeft,
  Eye, BarChart3, AlertTriangle, CheckCircle2, Loader2,
  ArrowRight,
} from "lucide-react";
import { useWritingAnalytics } from "@/hooks/useWritingAnalytics";

interface WritingSessionSummary {
  id: string;
  title: string;
  prompt: string | null;
  status: string;
  wordCount: number;
  totalKeystrokes: number;
  totalPastes: number;
  pastedChars: number;
  activeTimeMs: number;
  revisionCount: number;
  startedAt: string;
  lastEditedAt: string;
  submittedAt: string | null;
}

function formatDuration(ms: number) {
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "<1m";
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

/* ═══════════════════════════════════════
   MAIN PAGE — Session List
   ═══════════════════════════════════════ */
export default function WritingPage() {
  const [sessions, setSessions] = useState<WritingSessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "editor" | "report">("list");
  const [activeId, setActiveId] = useState<string | null>(null);

  const loadSessions = useCallback(() => {
    setLoading(true);
    fetch("/api/writing")
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setSessions(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadSessions(); }, [loadSessions]);

  const goBack = () => { setView("list"); setActiveId(null); loadSessions(); };

  if (view === "report" && activeId) return <WritingReport sessionId={activeId} onBack={goBack} />;
  if (view === "editor") return <WritingEditor sessionId={activeId} onBack={goBack} />;

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">Writing</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Write assignments with effort & originality tracking.
          </p>
        </div>
        <button
          onClick={() => { setActiveId(null); setView("editor"); }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-text-primary text-background rounded-xl text-sm font-semibold hover:bg-text-secondary transition-colors w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" /> New Writing
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : sessions.length === 0 ? (
        <EmptyState onNew={() => { setActiveId(null); setView("editor"); }} />
      ) : (
        <div className="space-y-2">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex items-center gap-4 p-4 bg-card-bg border border-border rounded-xl hover:border-primary/15 transition-all group"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/8 flex items-center justify-center flex-shrink-0">
                <FileText className="w-4.5 h-4.5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-text-primary text-sm truncate">{s.title}</h3>
                  <StatusBadge status={s.status} />
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] text-text-muted">
                  <span>{s.wordCount} words</span>
                  <span className="hidden sm:block w-1 h-1 rounded-full bg-border" />
                  <span>{formatDuration(s.activeTimeMs)} active</span>
                  {s.totalPastes > 0 && (
                    <>
                      <span className="hidden sm:block w-1 h-1 rounded-full bg-border" />
                      <span className="text-accent-orange">{s.totalPastes} pastes</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => { setActiveId(s.id); setView("report"); }}
                  className="p-2 rounded-lg text-text-muted hover:bg-surface-hover hover:text-primary transition-colors"
                  title="View report"
                >
                  <BarChart3 className="w-4 h-4" />
                </button>
                {s.status === "draft" && (
                  <button
                    onClick={() => { setActiveId(s.id); setView("editor"); }}
                    className="p-2 rounded-lg text-text-muted hover:bg-surface-hover hover:text-primary transition-colors"
                    title="Edit"
                  >
                    <PenTool className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════
   EDITOR — with inline live stats bar
   ═══════════════════════════════════════ */
function WritingEditor({ sessionId, onBack }: { sessionId: string | null; onBack: () => void }) {
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(sessionId);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const { onKeyDown, onPaste, onContentChange, onFocus, onBlur, finalize, liveStats } = useWritingAnalytics();

  useEffect(() => {
    if (sessionId) {
      fetch(`/api/writing/${sessionId}`)
        .then((r) => r.json())
        .then((d) => { if (d.title) setTitle(d.title); if (d.prompt) setPrompt(d.prompt); if (d.content) setContent(d.content); })
        .catch(() => {});
    }
  }, [sessionId]);

  const save = useCallback(async (status: "draft" | "submitted" = "draft") => {
    if (!title.trim()) return;
    setSaving(true);
    const analytics = finalize(content);
    try {
      const res = await fetch("/api/writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: savedId, title, prompt, content, status, ...analytics }),
      });
      const data = await res.json();
      if (data.id) { setSavedId(data.id); setLastSaved(new Date().toLocaleTimeString()); }
      if (status === "submitted") onBack();
    } catch {}
    setSaving(false);
  }, [title, prompt, content, savedId, finalize, onBack]);

  // Auto-save every 60s
  useEffect(() => {
    if (!title.trim() || !content.trim()) return;
    const t = setInterval(() => save("draft"), 60000);
    return () => clearInterval(t);
  }, [save, title, content]);

  const pasteRatio = content.length > 0 ? Math.round((liveStats.pastedChars / content.length) * 100) : 0;

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => { if (title.trim() && content.trim()) save("draft"); onBack(); }}
          className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          {lastSaved && <span className="text-[10px] text-text-muted">Saved {lastSaved}</span>}
          <button
            onClick={() => save("draft")}
            disabled={saving || !title.trim()}
            className="flex items-center gap-1.5 px-3 py-2 bg-card-bg border border-border text-text-primary rounded-lg text-xs font-semibold hover:bg-surface-hover disabled:opacity-40 transition-colors"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <button
            onClick={() => save("submitted")}
            disabled={saving || !title.trim() || !content.trim()}
            className="flex items-center gap-1.5 px-3 py-2 bg-text-primary text-background rounded-lg text-xs font-semibold hover:bg-text-secondary disabled:opacity-40 transition-colors"
          >
            <Send className="w-3.5 h-3.5" /> Submit
          </button>
        </div>
      </div>

      {/* Title & Prompt */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        className="w-full bg-transparent border-none text-xl sm:text-2xl font-bold text-text-primary outline-none placeholder:text-text-muted/30 mb-2"
      />
      <input
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Assignment prompt (optional)"
        className="w-full bg-transparent border-none text-sm text-text-muted outline-none placeholder:text-text-muted/30 mb-4"
      />

      {/* Live stats bar */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 px-3 sm:px-4 mb-4 bg-card-bg border border-border rounded-lg text-[10px] sm:text-[11px] text-text-muted">
        <span className="flex items-center gap-1"><Type className="w-3 h-3" /> {liveStats.wordCount}</span>
        <span className="w-px h-3 bg-border" />
        <span className="flex items-center gap-1"><Keyboard className="w-3 h-3" /> {liveStats.totalKeystrokes}</span>
        <span className="w-px h-3 bg-border" />
        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {liveStats.activeMinutes < 1 ? "<1" : liveStats.activeMinutes}m</span>
        {liveStats.totalPastes > 0 && (
          <>
            <span className="w-px h-3 bg-border" />
            <span className={`flex items-center gap-1.5 ${pasteRatio > 50 ? "text-accent-orange" : ""}`}>
              <ClipboardPaste className="w-3 h-3" /> {liveStats.totalPastes} pastes ({pasteRatio}%)
            </span>
          </>
        )}
      </div>

      {/* Editor */}
      <textarea
        value={content}
        onChange={(e) => { setContent(e.target.value); onContentChange(e.target.value); }}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder="Start writing..."
        className="w-full min-h-[40vh] sm:min-h-[55vh] bg-card-bg border border-border rounded-xl p-4 sm:p-5 text-text-primary text-sm leading-7 outline-none resize-none placeholder:text-text-muted/30 focus:ring-2 focus:ring-primary/15 focus:border-primary/40 transition-all"
      />

      <p className="text-[10px] text-text-muted mt-3 leading-relaxed">
        Your writing stats are tracked so you can see your effort and improvement over time. View your report after submitting.
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════
   REPORT — Detailed analytics view
   ═══════════════════════════════════════ */
function WritingReport({ sessionId, onBack }: { sessionId: string; onBack: () => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPlayback, setShowPlayback] = useState(false);
  const [playbackIdx, setPlaybackIdx] = useState(0);

  useEffect(() => {
    fetch(`/api/writing/${sessionId}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>;
  if (!data) return <div className="p-8 text-center text-text-muted">Not found. <button onClick={onBack} className="text-primary ml-2">Go back</button></div>;

  const pasteRatio = data.content?.length > 0 ? Math.round((data.pastedChars / data.content.length) * 100) : 0;
  const snaps = data.snapshots || [];

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors mb-6">
        <ChevronLeft className="w-4 h-4" /> Back
      </button>

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-xl font-bold text-text-primary">{data.title}</h1>
        <StatusBadge status={data.status} />
      </div>
      {data.prompt && <p className="text-sm text-text-muted mb-6 -mt-4">{data.prompt}</p>}

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <MetricCard label="Words" value={data.wordCount} />
        <MetricCard label="Keystrokes" value={data.totalKeystrokes} />
        <MetricCard label="Active Time" value={formatDuration(data.activeTimeMs)} />
        <MetricCard label="Idle Time" value={formatDuration(data.idleTimeMs)} />
        <MetricCard label="Revisions" value={data.revisionCount} />
        <MetricCard label="Pastes" value={data.totalPastes} warn={data.totalPastes > 5} />
        <MetricCard label="Pasted %" value={`${pasteRatio}%`} warn={pasteRatio > 50} />
        <MetricCard label="Deletions" value={data.totalDeletes} />
      </div>

      {/* Effort assessment */}
      <div className="bg-card-bg border border-border rounded-xl p-5 mb-6">
        <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">Effort Assessment</h2>
        <EffortMeter keystrokes={data.totalKeystrokes} wordCount={data.wordCount} pasteRatio={pasteRatio} activeMinutes={Math.round(data.activeTimeMs / 60000)} />
        <div className="mt-4 space-y-2">
          {pasteRatio > 50 && (
            <Flag type="warn" text={`High paste ratio (${pasteRatio}%). A large portion was pasted from external sources.`} />
          )}
          {data.activeTimeMs < 60000 && data.wordCount > 50 && (
            <Flag type="warn" text="Very low active time relative to word count. Content may have been pasted." />
          )}
          {pasteRatio <= 20 && data.activeTimeMs >= 60000 && (
            <Flag type="ok" text="Writing appears original with consistent typing effort." />
          )}
        </div>
      </div>

      {/* Timeline */}
      {snaps.length > 1 && (
        <div className="bg-card-bg border border-border rounded-xl p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Writing Timeline</h2>
            <button onClick={() => setShowPlayback(!showPlayback)} className="text-xs font-semibold text-primary flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> {showPlayback ? "Hide" : "Show"} Playback
            </button>
          </div>
          <div className="flex items-end gap-0.5 h-16">
            {snaps.map((s: any, i: number) => {
              const max = Math.max(...snaps.map((x: any) => x.wordCount), 1);
              const h = Math.max((s.wordCount / max) * 100, 6);
              return (
                <div key={i} className={`flex-1 rounded-t cursor-pointer transition-colors ${i === playbackIdx && showPlayback ? "bg-primary" : "bg-primary/15 hover:bg-primary/30"}`} style={{ height: `${h}%` }}
                  onClick={() => { setPlaybackIdx(i); setShowPlayback(true); }}
                  title={`${s.wordCount} words`}
                />
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] text-text-muted mt-1"><span>Start</span><span>Latest</span></div>

          {showPlayback && snaps[playbackIdx] && (
            <div className="mt-4 border-t border-border pt-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <button onClick={() => setPlaybackIdx(Math.max(0, playbackIdx - 1))} disabled={playbackIdx === 0} className="text-xs text-text-muted hover:text-text-primary disabled:opacity-30">Prev</button>
                  <span className="text-xs font-semibold text-text-primary">{playbackIdx + 1}/{snaps.length}</span>
                  <button onClick={() => setPlaybackIdx(Math.min(snaps.length - 1, playbackIdx + 1))} disabled={playbackIdx === snaps.length - 1} className="text-xs text-text-muted hover:text-text-primary disabled:opacity-30">Next</button>
                </div>
                <span className="text-[10px] text-text-muted">{new Date(snaps[playbackIdx].timestamp).toLocaleTimeString()} - {snaps[playbackIdx].wordCount} words</span>
              </div>
              <div className="bg-surface-hover rounded-lg p-4 text-xs text-text-secondary whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar leading-relaxed">
                {snaps[playbackIdx].content || "(empty)"}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Final content */}
      <div className="bg-card-bg border border-border rounded-xl p-5">
        <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Final Content</h2>
        <div className="text-sm text-text-secondary whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto custom-scrollbar">
          {data.content || "(empty)"}
        </div>
      </div>
    </div>
  );
}

/* ─── Shared Components ─── */

function StatusBadge({ status }: { status: string }) {
  const isSubmitted = status === "submitted";
  return (
    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
      isSubmitted ? "bg-accent-green/10 text-accent-green" : "bg-accent-orange/10 text-accent-orange"
    }`}>
      {status}
    </span>
  );
}

function MetricCard({ label, value, warn }: { label: string; value: string | number; warn?: boolean }) {
  return (
    <div className="bg-card-bg border border-border rounded-xl p-4">
      <p className="text-[10px] text-text-muted uppercase tracking-wider font-medium mb-1">{label}</p>
      <p className={`text-lg font-bold ${warn ? "text-accent-orange" : "text-text-primary"}`}>{value}</p>
    </div>
  );
}

function EffortMeter({ keystrokes, wordCount, pasteRatio, activeMinutes }: { keystrokes: number; wordCount: number; pasteRatio: number; activeMinutes: number }) {
  let score = 0;
  if (keystrokes > 0) score += 25;
  if (keystrokes > wordCount * 3) score += 15;
  if (pasteRatio < 20) score += 25;
  else if (pasteRatio < 50) score += 10;
  if (activeMinutes >= 5) score += 20;
  else if (activeMinutes >= 1) score += 10;
  if (wordCount > 50) score += 15;
  else if (wordCount > 10) score += 5;
  score = Math.min(score, 100);

  const level = score >= 75 ? "High" : score >= 40 ? "Moderate" : "Low";
  const color = score >= 75 ? "bg-accent-green" : score >= 40 ? "bg-accent-orange" : "bg-accent-red";
  const textColor = score >= 75 ? "text-accent-green" : score >= 40 ? "text-accent-orange" : "text-accent-red";

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-bold ${textColor}`}>{level} Effort</span>
        <span className="text-xs text-text-muted">{score}/100</span>
      </div>
      <div className="h-1.5 bg-border rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

function Flag({ type, text }: { type: "warn" | "ok"; text: string }) {
  return (
    <div className="flex items-start gap-2 text-xs">
      {type === "warn" ? (
        <AlertTriangle className="w-3.5 h-3.5 text-accent-orange flex-shrink-0 mt-0.5" />
      ) : (
        <CheckCircle2 className="w-3.5 h-3.5 text-accent-green flex-shrink-0 mt-0.5" />
      )}
      <span className="text-text-secondary">{text}</span>
    </div>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="text-center py-20 bg-card-bg border border-border rounded-xl">
      <PenTool className="w-10 h-10 text-text-muted mx-auto mb-3" />
      <h3 className="font-semibold text-text-primary">No writing sessions yet</h3>
      <p className="text-sm text-text-muted mt-1 mb-4">Start your first assignment to track your writing process.</p>
      <button onClick={onNew} className="px-4 py-2 bg-text-primary text-background rounded-lg text-sm font-semibold hover:bg-text-secondary transition-colors">
        Start Writing
      </button>
    </div>
  );
}
