"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap, Users, Library, BarChart3, BookOpen, Clock, TrendingUp,
  Calendar, Bell, ChevronRight, Sparkles, Target, Award, Flame, Zap,
  FileText, MessageSquare, Play, ArrowUpRight, BookMarked, Loader2,
} from "lucide-react";

interface Course {
  name: string;
  icon: string;
  color: string;
  topics: { name: string; completed: boolean; locked: boolean }[];
}

interface UserData {
  name: string;
  grade: string;
  level: number;
  xp: number;
  streak: number;
}

export default function UniversityDashboard() {
  const [user, setUser] = useState<UserData | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"courses" | "schedule" | "grades">("courses");

  useEffect(() => {
    Promise.all([
      fetch("/api/user/me").then((r) => r.json()),
      fetch("/api/ai/curriculum").then((r) => r.json()),
    ])
      .then(([userData, currData]) => {
        setUser({
          name: userData.name || "Scholar",
          grade: userData.grade || "University",
          level: userData.level || 1,
          xp: userData.xp || 0,
          streak: userData.streak || 0,
        });
        if (currData.curriculum?.term1) {
          setCourses(currData.curriculum.term1);
        }
      })
      .catch(() => {
        setUser({ name: "Scholar", grade: "University", level: 1, xp: 0, streak: 0 });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const firstName = user?.name?.split(" ")[0] || "Scholar";
  const totalTopics = courses.reduce((sum, c) => sum + c.topics.length, 0);
  const completedTopics = courses.reduce((sum, c) => sum + c.topics.filter((t) => t.completed).length, 0);
  const overallProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const totalCredits = courses.length * 3;

  const quickActions = [
    { label: "AI Research", icon: Sparkles, href: "/dashboard/ai-tutor", desc: "Ask anything", gradient: "from-violet-600 to-purple-500" },
    { label: "Study Room", icon: BookOpen, href: "/dashboard/ai-tutor", desc: "Your courses", gradient: "from-blue-600 to-cyan-500" },
    { label: "Community", icon: Users, href: "/dashboard/community", desc: "Discuss & share", gradient: "from-emerald-600 to-green-500" },
    { label: "Subjects", icon: BookMarked, href: "/dashboard/ai-tutor", desc: "Look up terms", gradient: "from-amber-600 to-orange-500" },
  ];

  return (
    <div className="p-4 lg:p-6 max-w-[1400px] mx-auto space-y-6">

      {/* ─── Hero Header ─── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-violet-950/80 to-slate-900 border border-white/[0.06] p-8 lg:p-10">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-violet-500/20 via-transparent to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-cyan-500/10 via-transparent to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <p className="text-violet-300 text-xs font-bold tracking-[0.2em] uppercase">Higher Education Portal</p>
              <div className="flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-400/30 rounded-full px-2.5 py-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-400 uppercase">Online</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/30 flex-shrink-0">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
                Welcome back,<br className="sm:hidden" /> {firstName}
              </h1>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              {user?.grade} &middot; {totalCredits} Active Credits &middot; {courses.length}&nbsp;Enrolled Courses &middot; {overallProgress === 100 ? "Semester complete" : overallProgress > 0 ? `${overallProgress}% through semester` : "Semester just started"}
            </p>

            {/* Stats Row */}
            <div className="flex flex-wrap gap-2 sm:gap-3 pt-2">
              <div className="flex items-center gap-2 bg-white/[0.06] border border-white/[0.08] rounded-xl px-3 sm:px-4 py-2">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="text-sm font-bold text-white">{user?.streak || 0}</span>
                <span className="text-xs text-slate-400">day streak</span>
              </div>
              <div className="flex items-center gap-2 bg-white/[0.06] border border-white/[0.08] rounded-xl px-3 sm:px-4 py-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold text-white">{user?.xp || 0}</span>
                <span className="text-xs text-slate-400">XP earned</span>
              </div>
              <div className="flex items-center gap-2 bg-white/[0.06] border border-white/[0.08] rounded-xl px-3 sm:px-4 py-2">
                <Award className="w-4 h-4 text-violet-400" />
                <span className="text-sm font-bold text-white">Level {user?.level || 1}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/[0.06] border border-white/[0.08] rounded-xl px-3 sm:px-4 py-2">
                <Target className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-bold text-white">{overallProgress}%</span>
                <span className="text-xs text-slate-400">complete</span>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex gap-3 flex-shrink-0">
            <Link
              href="/dashboard/ai-tutor"
              className="group px-5 py-3 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm rounded-xl transition-colors shadow-lg shadow-violet-600/30 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              AI Research
            </Link>
            <Link
              href="/dashboard/community"
              className="px-5 py-3 bg-white/[0.08] hover:bg-white/[0.12] text-white font-semibold text-sm rounded-xl transition-colors border border-white/[0.1] flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              Discuss
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Quick Actions Grid ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickActions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="group relative overflow-hidden bg-card-bg hover:bg-surface-hover border border-border rounded-2xl p-5 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-3.5 shadow-lg group-hover:scale-110 transition-transform`}>
              <action.icon className="w-5 h-5 text-white" />
            </div>
            <p className="font-bold text-text-primary text-sm">{action.label}</p>
            <p className="text-xs text-text-muted mt-0.5">{action.desc}</p>
            <ChevronRight className="absolute top-5 right-4 w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>

      {/* ─── Main Content Area ─── */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Left: Courses (2 cols) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-card-bg rounded-xl p-1 border border-border w-fit">
            {[
              { key: "courses", label: "My Courses", icon: BookOpen },
              { key: "schedule", label: "Schedule", icon: Calendar },
              { key: "grades", label: "Grades", icon: BarChart3 },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === tab.key
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "text-text-muted hover:text-text-primary hover:bg-surface-hover"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Courses Tab */}
          {activeTab === "courses" && (
            <div className="space-y-3">
              {courses.length === 0 ? (
                <div className="bg-card-bg border border-border rounded-2xl p-10 text-center">
                  <BookOpen className="w-10 h-10 text-text-muted mx-auto mb-3 opacity-40" />
                  <p className="text-text-secondary font-medium">No courses loaded yet.</p>
                  <Link href="/dashboard/ai-tutor" className="text-primary text-sm font-semibold mt-2 inline-block hover:underline">
                    View All Subjects →
                  </Link>
                </div>
              ) : (
                courses.map((course, idx) => {
                  const done = course.topics.filter((t) => t.completed).length;
                  const total = course.topics.length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  const nextTopic = course.topics.find((t) => !t.completed && !t.locked);

                  return (
                    <div
                      key={idx}
                      className="group bg-card-bg border border-border rounded-2xl p-5 hover:border-primary/20 transition-all hover:shadow-lg hover:shadow-primary/5"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${course.color} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                          <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-text-primary">{course.name}</h3>
                              <p className="text-xs text-text-muted mt-0.5">{total} topics &middot; {done} completed</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                                pct === 100
                                  ? "bg-accent-green/10 text-accent-green border border-accent-green/20"
                                  : pct > 0
                                  ? "bg-primary/10 text-primary border border-primary/20"
                                  : "bg-surface text-text-muted border border-border"
                              }`}>
                                {pct}%
                              </span>
                            </div>
                          </div>

                          {/* Progress bar */}
                          <div className="mt-3 h-1.5 bg-border-light rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-gradient-to-r ${course.color} rounded-full transition-all duration-700`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          {/* Next topic CTA */}
                          {nextTopic && (
                            <Link
                              href={`/dashboard/ai-tutor?topic=${encodeURIComponent(nextTopic.name)}&subject=${encodeURIComponent(course.name)}`}
                              className="mt-3 flex items-center gap-2 text-sm group/link"
                            >
                              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center group-hover/link:bg-primary/20 transition-colors">
                                <Play className="w-3.5 h-3.5 text-primary" />
                              </div>
                              <span className="text-text-secondary group-hover/link:text-primary transition-colors font-medium">
                                Continue: {nextTopic.name}
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 text-text-muted ml-auto" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              <Link
                href="/dashboard/ai-tutor"
                className="block text-center py-3 text-sm font-semibold text-primary hover:text-primary-light transition-colors"
              >
                View Full Curriculum →
              </Link>
            </div>
          )}

          {/* Schedule Tab */}
          {activeTab === "schedule" && (
            <div className="bg-card-bg border border-border rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-text-primary">Today&apos;s Schedule</h3>
                <span className="text-xs text-text-muted font-medium">
                  {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                </span>
              </div>
              {courses.slice(0, 3).map((course, idx) => {
                const hours = ["09:00 AM", "11:00 AM", "02:00 PM"];
                return (
                  <div key={idx} className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-hover transition-colors">
                    <div className="text-center min-w-[60px]">
                      <p className="text-sm font-bold text-text-primary">{hours[idx]}</p>
                      <p className="text-[10px] text-text-muted">90 min</p>
                    </div>
                    <div className="w-px h-10 bg-border" />
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${idx === 0 ? "bg-emerald-400 animate-pulse" : "bg-border"}`} />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-text-primary">{course.name}</p>
                      <p className="text-xs text-text-muted">Lecture &middot; Online</p>
                    </div>
                    {idx === 0 && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-md border border-emerald-400/20">
                        Now
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Grades Tab */}
          {activeTab === "grades" && (
            <div className="bg-card-bg border border-border rounded-2xl overflow-hidden">
              {/* Mobile: Card layout */}
              <div className="sm:hidden divide-y divide-border">
                {courses.map((course, idx) => {
                  const done = course.topics.filter((t) => t.completed).length;
                  const total = course.topics.length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  return (
                    <div key={idx} className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-text-primary text-sm">{course.name}</p>
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          pct === 100
                            ? "bg-accent-green/10 text-accent-green"
                            : "bg-primary/10 text-primary"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${pct === 100 ? "bg-accent-green" : "bg-primary"}`} />
                          {pct === 100 ? "Complete" : "In Progress"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-border-light rounded-full overflow-hidden">
                          <div className={`h-full bg-gradient-to-r ${course.color} rounded-full`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-bold text-text-secondary">{pct}%</span>
                        <span className="text-xs text-text-muted">{done}/{total}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop: Table layout */}
              <table className="hidden sm:table w-full text-left">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wider text-text-muted">
                    <th className="p-4 font-bold">Course</th>
                    <th className="p-4 font-bold text-center">Progress</th>
                    <th className="p-4 font-bold text-center">Topics</th>
                    <th className="p-4 font-bold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {courses.map((course, idx) => {
                    const done = course.topics.filter((t) => t.completed).length;
                    const total = course.topics.length;
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                    return (
                      <tr key={idx} className="hover:bg-surface-hover transition-colors">
                        <td className="p-4">
                          <p className="font-semibold text-text-primary text-sm">{course.name}</p>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 justify-center">
                            <div className="w-24 h-1.5 bg-border-light rounded-full overflow-hidden">
                              <div className={`h-full bg-gradient-to-r ${course.color} rounded-full`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs font-bold text-text-secondary">{pct}%</span>
                          </div>
                        </td>
                        <td className="p-4 text-center text-sm text-text-secondary font-medium">{done}/{total}</td>
                        <td className="p-4 text-right">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                            pct === 100
                              ? "bg-accent-green/10 text-accent-green border border-accent-green/20"
                              : "bg-primary/10 text-primary border border-primary/20"
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${pct === 100 ? "bg-accent-green" : "bg-primary animate-pulse"}`} />
                            {pct === 100 ? "Complete" : "In Progress"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5">
          {/* Academic Progress Card */}
          <div className="bg-card-bg border border-border rounded-2xl p-5 space-y-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <h3 className="font-bold text-text-primary text-sm">Academic Progress</h3>
            </div>

            {/* Circular progress */}
            <div className="flex justify-center">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-border-light" />
                  <circle
                    cx="60" cy="60" r="52" fill="none"
                    stroke="url(#progressGrad)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${overallProgress * 3.27} 327`}
                    className="transition-all duration-1000"
                  />
                  <defs>
                    <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-text-primary">{overallProgress}%</span>
                  <span className="text-[10px] text-text-muted font-medium">Overall</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface rounded-xl p-3 text-center">
                <p className="text-lg font-black text-text-primary">{completedTopics}</p>
                <p className="text-[10px] text-text-muted font-medium uppercase tracking-wider">Completed</p>
              </div>
              <div className="bg-surface rounded-xl p-3 text-center">
                <p className="text-lg font-black text-text-primary">{totalTopics - completedTopics}</p>
                <p className="text-[10px] text-text-muted font-medium uppercase tracking-wider">Remaining</p>
              </div>
            </div>
          </div>

          {/* Learning Summary */}
          <div className="bg-card-bg border border-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-text-muted" />
              <h3 className="font-bold text-text-primary text-sm">Your Learning</h3>
            </div>
            <div className="space-y-3">
              {[
                { text: `${courses.length} courses enrolled`, time: `${totalCredits} credits`, icon: BookOpen, color: "text-blue-400" },
                { text: `${completedTopics} topics completed`, time: `${totalTopics - completedTopics} remaining`, icon: Target, color: "text-emerald-400" },
                { text: `${user?.xp || 0} XP earned`, time: `Level ${user?.level || "Novice"}`, icon: Zap, color: "text-amber-400" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center flex-shrink-0">
                    <item.icon className={`w-3.5 h-3.5 ${item.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-text-primary truncate">{item.text}</p>
                    <p className="text-[10px] text-text-muted">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="bg-card-bg border border-border rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-text-primary text-sm">Resources</h3>
            {[
              { label: "Course Materials", icon: FileText, href: "/dashboard/documents" },
              { label: "My Notes", icon: BookMarked, href: "/dashboard/notes" },
              { label: "Settings", icon: Bell, href: "/dashboard/settings" },
            ].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-hover transition-colors group"
              >
                <link.icon className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors font-medium">{link.label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-text-muted ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
