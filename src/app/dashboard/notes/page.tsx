"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, X, StickyNote as StickyNoteIcon, Tag } from "lucide-react";

interface StickyNote {
  id: string;
  content: string;
  color: "slate" | "rose" | "sky" | "emerald" | "amber" | "violet";
  subject?: string;
  createdAt: Date;
}

const COLORS: { key: StickyNote["color"]; bg: string; border: string; dot: string; text: string }[] = [
  { key: "slate", bg: "bg-zinc-800/60", border: "border-zinc-700/50", dot: "bg-zinc-400", text: "text-zinc-100" },
  { key: "rose", bg: "bg-rose-950/40", border: "border-rose-800/30", dot: "bg-rose-400", text: "text-rose-100" },
  { key: "sky", bg: "bg-sky-950/40", border: "border-sky-800/30", dot: "bg-sky-400", text: "text-sky-100" },
  { key: "emerald", bg: "bg-emerald-950/40", border: "border-emerald-800/30", dot: "bg-emerald-400", text: "text-emerald-100" },
  { key: "amber", bg: "bg-amber-950/40", border: "border-amber-800/30", dot: "bg-amber-400", text: "text-amber-100" },
  { key: "violet", bg: "bg-violet-950/40", border: "border-violet-800/30", dot: "bg-violet-400", text: "text-violet-100" },
];

// Light mode overrides
const COLORS_LIGHT: Record<StickyNote["color"], { bg: string; border: string; text: string }> = {
  slate: { bg: "bg-zinc-50", border: "border-zinc-200", text: "text-zinc-800" },
  rose: { bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-900" },
  sky: { bg: "bg-sky-50", border: "border-sky-200", text: "text-sky-900" },
  emerald: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-900" },
  amber: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-900" },
  violet: { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-900" },
};

function getColorClasses(color: StickyNote["color"]) {
  const c = COLORS.find((x) => x.key === color)!;
  const l = COLORS_LIGHT[color];
  return {
    card: `${l.bg} ${l.border} ${l.text} dark:${c.bg} dark:${c.border} dark:${c.text}`,
    dot: c.dot,
  };
}

export default function NotesPage() {
  const [notes, setNotes] = useState<StickyNote[]>([
    { id: "1", content: "Photosynthesis = plants making food from sunlight!", color: "emerald", subject: "Science", createdAt: new Date(Date.now() - 86400000) },
    { id: "2", content: "3 x 4 = 12 (three groups of four)\n3 x 5 = 15\n3 x 6 = 18", color: "sky", subject: "Math", createdAt: new Date(Date.now() - 172800000) },
    { id: "3", content: "Nouns = person, place, thing\nVerbs = action words\nAdjectives = describing words", color: "rose", subject: "English", createdAt: new Date(Date.now() - 259200000) },
    { id: "4", content: "The water cycle:\n1. Evaporation\n2. Condensation\n3. Precipitation", color: "amber", subject: "Science", createdAt: new Date(Date.now() - 345600000) },
    { id: "5", content: "Remember to ask about fractions tomorrow!", color: "violet", createdAt: new Date(Date.now() - 43200000) },
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNewNote, setShowNewNote] = useState(false);
  const [newNoteColor, setNewNoteColor] = useState<StickyNote["color"]>("slate");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [newNoteSubject, setNewNoteSubject] = useState("");
  const [filter, setFilter] = useState("All");

  const addNote = () => {
    if (!newNoteContent.trim()) return;
    const note: StickyNote = {
      id: Date.now().toString(),
      content: newNoteContent,
      color: newNoteColor,
      subject: newNoteSubject || undefined,
      createdAt: new Date(),
    };
    setNotes((prev) => [note, ...prev]);
    setNewNoteContent("");
    setNewNoteSubject("");
    setShowNewNote(false);
  };

  const deleteNote = (id: string) => setNotes((prev) => prev.filter((n) => n.id !== id));

  const updateNote = (id: string, content: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, content } : n)));
    setEditingId(null);
  };

  const subjects = ["All", ...Array.from(new Set(notes.map((n) => n.subject).filter(Boolean))) as string[]];
  const filteredNotes = filter === "All" ? notes : notes.filter((n) => n.subject === filter);

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Notes</h1>
          <p className="text-sm text-text-muted mt-0.5">Quick notes to capture your thoughts while learning.</p>
        </div>
        <button
          onClick={() => setShowNewNote(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-text-primary text-background rounded-xl text-sm font-semibold hover:bg-text-secondary transition-colors"
        >
          <Plus className="w-4 h-4" /> New Note
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto no-scrollbar pb-1">
        {subjects.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              filter === s
                ? "bg-text-primary text-background"
                : "bg-card-bg border border-border text-text-muted hover:text-text-primary"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* New Note Form */}
      {showNewNote && (
        <div className="mb-6 bg-card-bg rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-text-primary">New Note</h3>
            <button onClick={() => setShowNewNote(false)} className="text-text-muted hover:text-text-primary">
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            placeholder="Write your note here..."
            className="w-full h-24 px-4 py-3 rounded-lg border border-border bg-background text-sm text-text-primary placeholder:text-text-muted resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            autoFocus
          />
          <div className="flex items-center justify-between mt-3 gap-4">
            <div className="flex items-center gap-4">
              {/* Color picker */}
              <div className="flex items-center gap-1.5">
                {COLORS.map((c) => (
                  <button
                    key={c.key}
                    onClick={() => setNewNoteColor(c.key)}
                    className={`w-5 h-5 rounded-full ${c.dot} border-2 transition-all ${
                      newNoteColor === c.key ? "border-text-primary scale-125" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
              <input
                type="text"
                value={newNoteSubject}
                onChange={(e) => setNewNoteSubject(e.target.value)}
                placeholder="Subject (optional)"
                className="px-3 py-1.5 rounded-lg border border-border text-xs bg-background text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary w-36"
              />
            </div>
            <button
              onClick={addNote}
              disabled={!newNoteContent.trim()}
              className="px-4 py-2 bg-text-primary text-background rounded-lg text-xs font-semibold hover:bg-text-secondary transition-all disabled:opacity-40"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Notes Grid */}
      {filteredNotes.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredNotes.map((note) => {
            const colors = getColorClasses(note.color);
            return (
              <div
                key={note.id}
                className={`group relative rounded-xl border p-4 transition-all hover:shadow-md ${colors.card}`}
              >
                {/* Top row: subject + actions */}
                <div className="flex items-center justify-between mb-2 min-h-[24px]">
                  {note.subject && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider opacity-60 flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5" /> {note.subject}
                    </span>
                  )}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-auto">
                    <button
                      onClick={() => setEditingId(note.id)}
                      className="w-6 h-6 rounded-md bg-black/10 dark:bg-white/10 flex items-center justify-center hover:bg-black/20 dark:hover:bg-white/20 transition-colors"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="w-6 h-6 rounded-md bg-black/10 dark:bg-white/10 flex items-center justify-center hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                {editingId === note.id ? (
                  <textarea
                    defaultValue={note.content}
                    autoFocus
                    onBlur={(e) => updateNote(note.id, e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) updateNote(note.id, e.currentTarget.value); }}
                    className="w-full h-24 bg-transparent text-sm resize-none outline-none"
                  />
                ) : (
                  <p className="text-sm whitespace-pre-line leading-relaxed min-h-[60px]">
                    {note.content}
                  </p>
                )}

                {/* Date */}
                <p className="text-[10px] opacity-40 mt-3 font-medium">
                  {note.createdAt.toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <StickyNoteIcon className="w-10 h-10 text-text-muted mx-auto mb-3" />
          <h3 className="font-semibold text-text-primary">No notes yet</h3>
          <p className="text-sm text-text-muted mt-1">Create your first note to start capturing ideas.</p>
        </div>
      )}
    </div>
  );
}
