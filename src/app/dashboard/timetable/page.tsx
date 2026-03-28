"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Clock,
  Plus,
  Trash2,
  Calculator,
  BookOpen,
  FlaskConical,
  Globe,
  Palette,
  Music,
  GraduationCap,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronRight,
  CalendarDays,
  Save,
  Loader2,
  Sparkles,
} from "lucide-react";

interface Period {
  id: string;
  subject: string;
  teacher: string;
  duration: number; // minutes
  startTime: string;
  days: string[];
  color: string;
}

interface ClassRecord {
  id: string;
  subject: string;
  date: string;
  status: "completed" | "partial" | "missed";
  duration: number;
  attended: number;
  notes?: string;
}

const subjectColors: Record<string, string> = {
  Mathematics: "from-blue-500 to-indigo-600",
  English: "from-emerald-500 to-green-600",
  Science: "from-violet-500 to-purple-600",
  "Social Studies": "from-orange-500 to-red-600",
  Art: "from-pink-500 to-rose-600",
  Music: "from-amber-500 to-yellow-600",
  Physics: "from-cyan-500 to-teal-600",
  Chemistry: "from-purple-500 to-violet-600",
  Biology: "from-red-500 to-pink-600",
  "Computer Science": "from-blue-600 to-indigo-700",
  default: "from-gray-500 to-gray-600",
};

const subjectIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Mathematics: Calculator,
  English: BookOpen,
  Science: FlaskConical,
  "Social Studies": Globe,
  Art: Palette,
  Music: Music,
};

const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function TimetablePage() {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [classHistory] = useState<ClassRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [subjectOptions, setSubjectOptions] = useState<{ name: string; icon: React.ComponentType<{ className?: string }>; teacher: string; color: string }[]>([]);

  // Fetch timetable from AI on mount
  useEffect(() => {
    fetch("/api/ai/curriculum")
      .then((r) => r.json())
      .then((currData) => {
        const courseNames = (currData.curriculum?.term1 || []).map((c: { name: string }) => c.name);

        return fetch("/api/ai/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "timetable", context: { subjects: courseNames } }),
        }).then((r) => r.json());
      })
      .then((timetableRes) => {
        if (timetableRes.data?.periods) {
          const aiPeriods: Period[] = timetableRes.data.periods.map((p: { subject: string; teacher: string; duration: number; time: string; days: string[]; room?: string }, idx: number) => ({
            id: String(idx + 1),
            subject: p.subject,
            teacher: p.teacher,
            duration: p.duration,
            startTime: p.time,
            days: p.days.map((d: string) => d.slice(0, 3)),
            color: subjectColors[p.subject] || subjectColors.default,
          }));
          setPeriods(aiPeriods);

          // Build subject options from AI data
          const opts = aiPeriods.map((p) => ({
            name: p.subject,
            icon: subjectIcons[p.subject] || GraduationCap,
            teacher: p.teacher,
            color: p.color,
          }));
          const unique = opts.filter((o, i, arr) => arr.findIndex((a) => a.name === o.name) === i);
          setSubjectOptions(unique);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const [showAddPeriod, setShowAddPeriod] = useState(false);
  const [newPeriod, setNewPeriod] = useState({ subject: "", duration: 60, startTime: "09:00", days: [] as string[] });
  const [activeTab, setActiveTab] = useState<"schedule" | "history">("schedule");

  const getSubjectIcon = (subject: string) => {
    const found = subjectOptions.find((s) => s.name === subject);
    return found?.icon || GraduationCap;
  };

  const addPeriod = () => {
    if (!newPeriod.subject || newPeriod.days.length === 0) return;
    const subjectInfo = subjectOptions.find((s) => s.name === newPeriod.subject);
    if (!subjectInfo) return;

    const period: Period = {
      id: Date.now().toString(),
      subject: newPeriod.subject,
      teacher: subjectInfo.teacher,
      duration: newPeriod.duration,
      startTime: newPeriod.startTime,
      days: newPeriod.days,
      color: subjectInfo.color,
    };
    setPeriods((prev) => [...prev, period]);
    setNewPeriod({ subject: "", duration: 60, startTime: "09:00", days: [] });
    setShowAddPeriod(false);
  };

  const removePeriod = (id: string) => {
    setPeriods((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleDay = (day: string) => {
    setNewPeriod((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : [...prev.days, day],
    }));
  };

  // Get today's schedule
  const todayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];
  const todaySchedule = periods
    .filter((p) => p.days.includes(todayName))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const totalWeeklyMinutes = periods.reduce((acc, p) => acc + p.duration * p.days.length, 0);
  const completedClasses = classHistory.filter((c) => c.status === "completed").length;
  const missedClasses = classHistory.filter((c) => c.status === "missed").length;

  const statusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="w-4 h-4 text-accent-green" />;
      case "partial": return <AlertTriangle className="w-4 h-4 text-accent-orange" />;
      case "missed": return <XCircle className="w-4 h-4 text-accent-red" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <div className="text-center">
          <p className="text-text-primary font-semibold">Generating your timetable...</p>
          <p className="text-text-muted text-sm mt-1">AI is creating a schedule based on your courses</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary flex items-center gap-2">
            Class Timetable
            <span className="text-xs font-medium text-text-muted bg-surface px-2.5 py-1 rounded-lg border border-border flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> AI Generated
            </span>
          </h1>
          <p className="text-text-secondary mt-1">Set your class periods and track attendance</p>
        </div>
        <button
          onClick={() => setShowAddPeriod(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Period
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-card-bg rounded-2xl border border-border p-4">
          <Clock className="w-5 h-5 text-primary mb-2" />
          <p className="text-2xl font-bold text-text-primary">{Math.round(totalWeeklyMinutes / 60)}h</p>
          <p className="text-xs text-text-muted">Weekly study time</p>
        </div>
        <div className="bg-card-bg rounded-2xl border border-border p-4">
          <CalendarDays className="w-5 h-5 text-secondary mb-2" />
          <p className="text-2xl font-bold text-text-primary">{periods.length}</p>
          <p className="text-xs text-text-muted">Scheduled subjects</p>
        </div>
        <div className="bg-card-bg rounded-2xl border border-border p-4">
          <CheckCircle2 className="w-5 h-5 text-accent-green mb-2" />
          <p className="text-2xl font-bold text-text-primary">{completedClasses}</p>
          <p className="text-xs text-text-muted">Classes completed</p>
        </div>
        <div className="bg-card-bg rounded-2xl border border-border p-4">
          <XCircle className="w-5 h-5 text-accent-red mb-2" />
          <p className="text-2xl font-bold text-text-primary">{missedClasses}</p>
          <p className="text-xs text-text-muted">Classes missed</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 bg-card-bg rounded-xl p-1.5 border border-border w-fit">
        <button
          onClick={() => setActiveTab("schedule")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "schedule" ? "bg-primary text-white shadow-md shadow-primary/20" : "text-text-secondary hover:text-primary"
          }`}
        >
          Schedule
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "history" ? "bg-primary text-white shadow-md shadow-primary/20" : "text-text-secondary hover:text-primary"
          }`}
        >
          Class History
        </button>
      </div>

      {/* Add Period Form */}
      {showAddPeriod && (
        <div className="mb-6 bg-card-bg rounded-2xl border border-border p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-text-primary">Add New Period</h3>
            <button onClick={() => setShowAddPeriod(false)} className="text-text-muted hover:text-text-primary text-sm">Cancel</button>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Subject</label>
              <select
                value={newPeriod.subject}
                onChange={(e) => setNewPeriod((prev) => ({ ...prev, subject: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="">Select a subject</option>
                {subjectOptions.map((s) => (
                  <option key={s.name} value={s.name}>{s.name} — {s.teacher}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Duration (minutes)</label>
              <select
                value={newPeriod.duration}
                onChange={(e) => setNewPeriod((prev) => ({ ...prev, duration: parseInt(e.target.value) }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                {[30, 45, 60, 90, 120, 150, 180].map((d) => (
                  <option key={d} value={d}>{d} min ({d >= 60 ? `${Math.floor(d / 60)}h${d % 60 ? ` ${d % 60}m` : ""}` : `${d}m`})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Start Time</label>
              <input
                type="time"
                value={newPeriod.startTime}
                onChange={(e) => setNewPeriod((prev) => ({ ...prev, startTime: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Days</label>
              <div className="flex gap-1.5">
                {dayLabels.map((day) => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                      newPeriod.days.includes(day)
                        ? "bg-primary text-white"
                        : "bg-background border border-border text-text-muted hover:border-primary/30"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={addPeriod}
            disabled={!newPeriod.subject || newPeriod.days.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-all disabled:opacity-40"
          >
            <Save className="w-4 h-4" />
            Save Period
          </button>
        </div>
      )}

      {activeTab === "schedule" && (
        <div className="grid lg:grid-cols-[1fr,340px] gap-6">
          {/* Today's Classes */}
          <div>
            <h3 className="font-semibold text-text-primary mb-4">
              Today&apos;s Classes — {todayName}
              <span className="text-sm font-normal text-text-muted ml-2">
                ({todaySchedule.length} {todaySchedule.length === 1 ? "class" : "classes"})
              </span>
            </h3>
            {todaySchedule.length === 0 ? (
              <div className="bg-card-bg rounded-2xl border border-border p-8 text-center">
                <CalendarDays className="w-10 h-10 text-text-muted mx-auto mb-3" />
                <p className="text-sm text-text-muted">No classes scheduled for today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todaySchedule.map((period) => {
                  const Icon = getSubjectIcon(period.subject);
                  const endHour = parseInt(period.startTime.split(":")[0]) + Math.floor(period.duration / 60);
                  const endMin = parseInt(period.startTime.split(":")[1]) + (period.duration % 60);
                  const endTime = `${String(endHour + Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}`;

                  return (
                    <div key={period.id} className="bg-card-bg rounded-2xl border border-border p-5 hover:shadow-md hover:border-primary/20 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${period.color} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                          <Icon className="w-7 h-7 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-text-primary">{period.subject}</h4>
                          <p className="text-sm text-text-muted">{period.teacher}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-text-muted flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {period.startTime} — {endTime}
                            </span>
                            <span className="text-xs text-text-muted">
                              {period.duration} min
                            </span>
                          </div>
                        </div>
                        <Link
                          href={`/dashboard/ai-tutor?subject=${encodeURIComponent(period.subject)}&teacher=${encodeURIComponent(period.teacher)}&duration=${period.duration}`}
                          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/20 transition-all opacity-80 group-hover:opacity-100"
                        >
                          <Play className="w-4 h-4" />
                          Start Class
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Weekly Overview */}
          <div>
            <h3 className="font-semibold text-text-primary mb-4">Full Weekly Schedule</h3>
            <div className="bg-card-bg rounded-2xl border border-border overflow-hidden">
              {periods.map((period) => {
                const Icon = getSubjectIcon(period.subject);
                return (
                  <div key={period.id} className="flex items-center gap-3 px-4 py-3 border-b border-border-light last:border-0 group">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${period.color} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary">{period.subject}</p>
                      <p className="text-[10px] text-text-muted">
                        {period.days.join(", ")} · {period.startTime} · {period.duration}min
                      </p>
                    </div>
                    <button
                      onClick={() => removePeriod(period.id)}
                      className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-accent-red hover:bg-accent-red/10 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Per-subject time breakdown */}
            <h3 className="font-semibold text-text-primary mb-3 mt-6">Weekly Time per Subject</h3>
            <div className="space-y-2">
              {subjectOptions.filter((s) => periods.some((p) => p.subject === s.name)).map((subject) => {
                const subjectPeriods = periods.filter((p) => p.subject === subject.name);
                const totalMin = subjectPeriods.reduce((a, p) => a + p.duration * p.days.length, 0);
                const Icon = subject.icon;
                return (
                  <div key={subject.name} className="bg-card-bg rounded-xl border border-border p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium text-text-primary">{subject.name}</span>
                      </div>
                      <span className="text-xs font-semibold text-primary">
                        {Math.floor(totalMin / 60)}h {totalMin % 60 > 0 ? `${totalMin % 60}m` : ""}/week
                      </span>
                    </div>
                    <div className="h-1.5 bg-border-light rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${subject.color} rounded-full`}
                        style={{ width: `${Math.min((totalMin / totalWeeklyMinutes) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Class History Tab */}
      {activeTab === "history" && (
        <div className="space-y-3">
          {classHistory.map((record) => {
            const Icon = getSubjectIcon(record.subject);
            const subjectInfo = subjectOptions.find((s) => s.name === record.subject);
            return (
              <div key={record.id} className="bg-card-bg rounded-2xl border border-border p-4 flex items-center gap-4">
                {statusIcon(record.status)}
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${subjectInfo?.color || "from-gray-400 to-gray-500"} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-text-primary">{record.subject}</h4>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      record.status === "completed" ? "bg-accent-green/10 text-accent-green"
                        : record.status === "partial" ? "bg-accent-orange/10 text-accent-orange"
                        : "bg-accent-red/10 text-accent-red"
                    }`}>
                      {record.status === "completed" ? "Completed" : record.status === "partial" ? "Partial" : "Missed"}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">{record.date} · {record.attended}/{record.duration} min attended</p>
                  {record.notes && (
                    <p className="text-xs text-text-secondary mt-1 italic">{record.notes}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-text-primary">
                    {record.duration > 0 ? Math.round((record.attended / record.duration) * 100) : 0}%
                  </p>
                  <p className="text-[10px] text-text-muted">attendance</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
