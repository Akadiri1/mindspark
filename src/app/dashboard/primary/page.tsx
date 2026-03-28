"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen, Calculator, Microscope, Globe, Palette, Backpack, Star,
  CheckCircle2, ChevronRight, Compass, Sparkles, Flame, Zap, Award,
  Play, Loader2, Target,
} from "lucide-react";

interface Course {
  name: string;
  icon: string;
  color: string;
  topics: { name: string; completed: boolean; locked: boolean }[];
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Calculator, BookOpen, Microscope, Globe, Palette,
};

// Determine if grade is lower primary (1-3) or upper primary (4-6)
function getGradeNum(grade: string): number {
  const match = grade.match(/\d+/);
  return match ? parseInt(match[0]) : 4;
}

export default function PrimaryDashboard() {
  const [userName, setUserName] = useState("Student");
  const [userGrade, setUserGrade] = useState("");
  const [userLevel, setUserLevel] = useState(1);
  const [userXp, setUserXp] = useState(0);
  const [userStreak, setUserStreak] = useState(0);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [dailyQuests, setDailyQuests] = useState<{ task: string; done: boolean }[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/me").then((r) => r.json()),
      fetch("/api/ai/curriculum").then((r) => r.json()),
    ])
      .then(([userData, currData]) => {
        if (userData.name) setUserName(userData.name);
        if (userData.grade) setUserGrade(userData.grade);
        if (userData.level) setUserLevel(userData.level);
        if (userData.xp) setUserXp(userData.xp);
        if (userData.streak) setUserStreak(userData.streak);

        if (currData.curriculum?.term1) {
          setCourses(currData.curriculum.term1);
          // Generate daily quests from actual courses
          const quests = currData.curriculum.term1.slice(0, 3).map((c: Course) => {
            const nextTopic = c.topics.find((t) => !t.completed && !t.locked);
            return {
              task: nextTopic ? `Study: ${nextTopic.name}` : `Review ${c.name}`,
              done: !nextTopic,
            };
          });
          setDailyQuests(quests);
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
  const gradeNum = getGradeNum(userGrade);
  const isLowerPrimary = gradeNum <= 3;
  // Lower primary (1–3): warmer colours + playful tone. Upper primary (4–6): slightly more academic.
  const heroBg = isLowerPrimary
    ? "from-pink-500 via-orange-400 to-amber-400"
    : "from-indigo-500 via-purple-500 to-violet-600";
  const greeting = isLowerPrimary
    ? `Hi ${firstName}! 🎉`
    : `Good work, ${firstName}!`;
  const subGreeting = isLowerPrimary
    ? `You're doing amazing! Let's learn something fun today.`
    : `You have ${courses.length} subjects ready. Keep pushing forward!`;

  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto space-y-6">

      {/* Hero Banner */}
      <div className={`relative bg-gradient-to-br ${heroBg} rounded-3xl p-8 lg:p-10 text-white overflow-hidden`}>
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-yellow-400/20 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-pink-500/20 rounded-full blur-[60px] pointer-events-none" />
        <div className="absolute right-6 bottom-4 opacity-10 pointer-events-none">
          <Backpack className="w-48 h-48" />
        </div>

        <div className="relative z-10">
          {/* Grade badge */}
          {userGrade && (
            <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-bold mb-3">
              <Star className="w-3 h-3 text-yellow-300 fill-yellow-300" />
              {userGrade}
            </div>
          )}
          <h1 className={`${isLowerPrimary ? "text-4xl lg:text-5xl" : "text-3xl lg:text-4xl"} font-black mb-2`}>{greeting}</h1>
          <p className="text-lg font-medium opacity-90 max-w-lg">{subGreeting}</p>

          {/* Stats */}
          <div className="flex flex-wrap gap-3 mt-6">
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2">
              <Flame className="w-4 h-4 text-orange-300" />
              <span className="text-sm font-bold">{userStreak} day streak</span>
            </div>
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2">
              <Zap className="w-4 h-4 text-yellow-300" />
              <span className="text-sm font-bold">{userXp} XP</span>
            </div>
            <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2">
              <Award className="w-4 h-4 text-cyan-300" />
              <span className="text-sm font-bold">Level {userLevel}</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <Link href="/dashboard/ai-tutor" className="px-6 py-3 bg-white text-indigo-600 font-bold rounded-xl shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Ask AI Tutor
            </Link>
            <Link href="/dashboard/ai-tutor" className="px-6 py-3 bg-white/15 hover:bg-white/25 text-white font-bold rounded-xl border border-white/20 transition-colors flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> All Subjects
            </Link>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Core Subjects from AI */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 text-text-primary">
            <Compass className="text-primary w-5 h-5" /> Your Subjects
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {courses.slice(0, 6).map((course, i) => {
              const done = course.topics.filter((t) => t.completed).length;
              const total = course.topics.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const Icon = iconMap[course.icon] || BookOpen;
              const nextTopic = course.topics.find((t) => !t.completed && !t.locked);

              return (
                <div
                  key={i}
                  className="bg-card-bg border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${course.color} flex items-center justify-center mb-3 text-white shadow-md group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-text-primary mb-1">{course.name}</h3>
                  <div className="w-full h-2 bg-border-light rounded-full overflow-hidden mb-2">
                    <div className={`bg-gradient-to-r ${course.color} h-full rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-text-muted">{pct}% Complete</p>
                    <p className="text-xs text-text-muted">{done}/{total}</p>
                  </div>
                  {nextTopic && (
                    <Link
                      href={`/dashboard/ai-tutor?topic=${encodeURIComponent(nextTopic.name)}&subject=${encodeURIComponent(course.name)}`}
                      className="mt-3 flex items-center gap-2 text-xs text-primary font-semibold hover:underline"
                    >
                      <Play className="w-3 h-3" /> {nextTopic.name}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Quest Log */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 text-text-primary">
            <Star className="text-amber-400 w-5 h-5" /> Today&apos;s Quests
          </h2>
          <div className="bg-card-bg rounded-2xl p-5 border border-border space-y-3">
            {dailyQuests.map((quest, i) => (
              <div key={i} className="flex items-start gap-3">
                {quest.done ? (
                  <CheckCircle2 className="w-5 h-5 text-accent-green flex-shrink-0 mt-0.5" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-border flex-shrink-0 mt-0.5" />
                )}
                <span className={`text-sm font-medium ${quest.done ? "line-through text-text-muted" : "text-text-primary"}`}>
                  {quest.task}
                </span>
              </div>
            ))}
            {dailyQuests.length === 0 && (
              <p className="text-sm text-text-muted text-center py-4">Loading quests...</p>
            )}
          </div>

          {/* Quick Links */}
          <div className="bg-card-bg rounded-2xl p-5 border border-border space-y-2">
            <h3 className="font-bold text-text-primary text-sm mb-3">Quick Links</h3>
            {[
              { label: "AI Tutor", href: "/dashboard/ai-tutor", icon: BookOpen },
              { label: "Writing", href: "/dashboard/writing", icon: Target },
              { label: "Subjects", href: "/dashboard/ai-tutor", icon: BookOpen },
            ].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-hover transition-colors group"
              >
                <link.icon className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                <span className="text-sm text-text-secondary group-hover:text-text-primary font-medium">{link.label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-text-muted ml-auto" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
