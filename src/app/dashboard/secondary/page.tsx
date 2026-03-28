"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BrainCircuit, BookOpen, PenLine, FileUp, Flame, Star, Calculator,
  BookMarked, Microscope, ChevronRight, Target, Sparkles, Zap, Award,
  CheckCircle2, Circle, Play, Loader2, Clock, Heart, Cpu, Globe, Palette,
  Music, Code, Atom, Scale,
} from "lucide-react";

interface Course {
  name: string;
  icon: string;
  color: string;
  topics: { name: string; completed: boolean; locked: boolean }[];
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Calculator, BookOpen, Microscope, Globe, Palette, Music, Code, Heart, Cpu,
  BookMarked, Scale, Atom,
};

export default function SecondaryDashboard() {
  const [userName, setUserName] = useState("Student");
  const [userStreak, setUserStreak] = useState(0);
  const [userLevel, setUserLevel] = useState(1);
  const [userXp, setUserXp] = useState(0);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/me").then((r) => r.json()),
      fetch("/api/ai/curriculum").then((r) => r.json()),
    ])
      .then(([userData, currData]) => {
        if (userData.name) setUserName(userData.name);
        if (userData.streak) setUserStreak(userData.streak);
        if (userData.level) setUserLevel(userData.level);
        if (userData.xp) setUserXp(userData.xp);
        if (currData.curriculum?.term1) {
          setCourses(currData.curriculum.term1);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const firstName = userName.split(" ")[0];
  const totalTopics = courses.reduce((s, c) => s + c.topics.length, 0);
  const completedTopics = courses.reduce((s, c) => s + c.topics.filter((t) => t.completed).length, 0);

  const quickActions = [
    { label: "AI Tutor", icon: BrainCircuit, href: "/dashboard/ai-tutor", color: "from-violet-500 to-purple-600", desc: "Ask anything" },
    { label: "AI Tutor", icon: BookOpen, href: "/dashboard/ai-tutor", color: "from-emerald-500 to-green-600", desc: "Interactive reading" },
    { label: "Practice", icon: PenLine, href: "/dashboard/communication/practice", color: "from-orange-500 to-amber-600", desc: "Skill building" },
    { label: "Documents", icon: FileUp, href: "/dashboard/documents", color: "from-pink-500 to-rose-600", desc: "AI analysis" },
  ];

  // Build daily agenda from real courses
  const dailyAgenda = courses.slice(0, 4).map((c) => {
    const nextTopic = c.topics.find((t) => !t.completed && !t.locked);
    const allDone = c.topics.every((t) => t.completed);
    return {
      task: nextTopic ? `${c.name}: ${nextTopic.name}` : `Review ${c.name}`,
      done: allDone,
    };
  });

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">
            Welcome, {firstName}!
          </h1>
          <p className="text-text-secondary mt-1 font-medium">
            Secondary Dashboard &middot; {courses.length} subjects &middot; {completedTopics}/{totalTopics} topics completed
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-accent-orange/10 rounded-xl border border-accent-orange/20">
            <Flame className="w-4 h-4 text-accent-orange" />
            <span className="text-sm font-bold text-accent-orange">{userStreak} Day Streak</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-xl border border-primary/20">
            <Award className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold text-primary">Level {userLevel}</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickActions.map((action, i) => (
          <Link
            key={i}
            href={action.href}
            className="group relative overflow-hidden rounded-2xl p-5 bg-card-bg border border-border hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all"
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-md`}>
              <action.icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-text-primary text-sm">{action.label}</h3>
            <p className="text-xs text-text-muted mt-0.5">{action.desc}</p>
            <ChevronRight className="absolute top-5 right-4 w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 transition-all" />
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Continue Learning - from AI curriculum */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" /> Continue Studies
            </h2>
            <Link href="/dashboard/ai-tutor" className="text-sm text-primary font-bold hover:underline">
              Full Curriculum →
            </Link>
          </div>
          <div className="space-y-3">
            {courses.slice(0, 5).map((course, i) => {
              const done = course.topics.filter((t) => t.completed).length;
              const total = course.topics.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const nextTopic = course.topics.find((t) => !t.completed && !t.locked);
              const Icon = iconMap[course.icon] || BookOpen;

              return (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 bg-card-bg rounded-2xl border border-border hover:border-primary/20 transition-all group"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${course.color} flex items-center justify-center flex-shrink-0 shadow-md`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-bold text-text-primary">{course.name}</h3>
                      <span className="text-xs font-bold text-text-muted">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-border-light rounded-full overflow-hidden mb-1.5">
                      <div className={`h-full bg-gradient-to-r ${course.color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                    {nextTopic && (
                      <Link
                        href={`/dashboard/ai-tutor?topic=${encodeURIComponent(nextTopic.name)}&subject=${encodeURIComponent(course.name)}`}
                        className="text-xs text-text-muted hover:text-primary font-medium flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" /> Next: {nextTopic.name}
                      </Link>
                    )}
                  </div>
                  {pct === 100 && (
                    <CheckCircle2 className="w-5 h-5 text-accent-green flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          {/* Daily Agenda from courses */}
          <div className="bg-gradient-to-br from-indigo-600 to-primary rounded-2xl p-5 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-[80px] opacity-15 pointer-events-none" />
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <Target className="w-5 h-5" />
              <h3 className="font-bold">Daily Agenda</h3>
            </div>
            <div className="space-y-2.5 relative z-10">
              {dailyAgenda.map((goal, i) => (
                <div key={i} className="flex items-center gap-3">
                  {goal.done ? (
                    <CheckCircle2 className="w-4 h-4 text-white/80 flex-shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-white/30 flex-shrink-0" />
                  )}
                  <span className={`text-sm font-medium truncate ${goal.done ? "line-through text-white/50" : "text-white/90"}`}>
                    {goal.task}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Card */}
          <div className="bg-card-bg rounded-2xl p-5 border border-border space-y-4">
            <h3 className="font-bold text-text-primary text-sm flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" /> Your Stats
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface rounded-xl p-3 text-center">
                <p className="text-xl font-black text-text-primary">{userXp}</p>
                <p className="text-[10px] text-text-muted font-medium uppercase tracking-wider">Total XP</p>
              </div>
              <div className="bg-surface rounded-xl p-3 text-center">
                <p className="text-xl font-black text-text-primary">{completedTopics}</p>
                <p className="text-[10px] text-text-muted font-medium uppercase tracking-wider">Topics Done</p>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="bg-card-bg rounded-2xl p-5 border border-border space-y-2">
            {[
              { label: "Timetable", href: "/dashboard/timetable", icon: Clock },
              { label: "Notes", href: "/dashboard/notes", icon: BookMarked },
              { label: "Subjects", href: "/dashboard/ai-tutor", icon: BookOpen },
              { label: "Settings", href: "/dashboard/settings", icon: Star },
            ].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-hover transition-colors group"
              >
                <link.icon className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                <span className="text-sm text-text-secondary group-hover:text-text-primary font-medium">{link.label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-text-muted ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
