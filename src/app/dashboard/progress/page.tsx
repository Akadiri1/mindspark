"use client";

import { useState, useEffect } from "react";
import {
  BookOpen, Clock, PenLine, Flame, Calculator, Microscope, Globe,
  Palette, CheckCircle2, Trophy, BookMarked, BrainCircuit, FileUp,
  TrendingUp, Loader2, Sparkles, Zap, Award, Heart, Cpu, Code,
  Music, Scale, Atom,
} from "lucide-react";

interface Course {
  name: string;
  icon: string;
  color: string;
  topics: { name: string; completed: boolean; locked: boolean }[];
}

interface ProgressData {
  weeklyData: { day: string; hours: number; lessons: number }[];
  insights: { type: string; message: string }[];
  subjectPerformance: { name: string; score: number; grade: string; trend: string }[];
  weeklyGoal: { target: number; completed: number; unit: string };
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Calculator, BookOpen, Microscope, Globe, Palette, Music, Code, Heart, Cpu,
  BookMarked, Scale, Atom,
};

export default function ProgressPage() {
  const [user, setUser] = useState<{ name: string; level: number; xp: number; streak: number } | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/me").then((r) => r.json()),
      fetch("/api/ai/curriculum").then((r) => r.json()),
    ])
      .then(([userData, currData]) => {
        setUser({
          name: userData.name || "Student",
          level: userData.level || 1,
          xp: userData.xp || 0,
          streak: userData.streak || 0,
        });

        const term1Courses = currData.curriculum?.term1 || [];
        setCourses(term1Courses);

        // Fetch AI-generated progress insights
        const subjectNames = term1Courses.map((c: Course) => c.name);
        return fetch("/api/ai/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "progress_insights",
            context: { subjects: subjectNames },
          }),
        }).then((r) => r.json());
      })
      .then((progressRes) => {
        if (progressRes.data) {
          setProgressData(progressRes.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-text-primary font-semibold">Analyzing your progress...</p>
      </div>
    );
  }

  const totalTopics = courses.reduce((s, c) => s + c.topics.length, 0);
  const completedTopics = courses.reduce((s, c) => s + c.topics.filter((t) => t.completed).length, 0);
  const totalHours = progressData?.weeklyData.reduce((s, d) => s + d.hours, 0) || 0;
  const totalLessons = progressData?.weeklyData.reduce((s, d) => s + d.lessons, 0) || 0;
  const maxHours = Math.max(...(progressData?.weeklyData.map((d) => d.hours) || [1]));

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">My Progress</h1>
          <p className="text-text-secondary mt-1">Track your learning journey</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-text-muted bg-surface px-3 py-1.5 rounded-lg border border-border flex items-center gap-1.5">
            <Sparkles className="w-3 h-3" /> AI Insights
          </span>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Topics Done", value: `${completedTopics}/${totalTopics}`, icon: BookOpen, change: `${courses.length} subjects`, color: "bg-blue-500/10" },
          { label: "Study Hours", value: `${totalHours.toFixed(1)}h`, icon: Clock, change: "This week", color: "bg-green-500/10" },
          { label: "Lessons", value: String(totalLessons), icon: PenLine, change: "This week", color: "bg-purple-500/10" },
          { label: "Day Streak", value: String(user?.streak || 0), icon: Flame, change: "Keep it going!", color: "bg-orange-500/10" },
        ].map((stat, i) => (
          <div key={i} className="bg-card-bg rounded-2xl border border-border p-5">
            <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5 text-primary" />
            </div>
            <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
            <p className="text-xs text-text-muted mt-0.5">{stat.label}</p>
            <p className="text-xs text-accent-green font-medium mt-1">{stat.change}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly Activity Chart */}
        <div className="lg:col-span-2 bg-card-bg rounded-2xl border border-border p-6">
          <h3 className="font-semibold text-text-primary mb-6">Study Time This Week</h3>
          <div className="flex items-end gap-3 h-48">
            {(progressData?.weeklyData || []).map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs font-medium text-text-primary">{day.hours}h</span>
                <div className="w-full bg-border-light rounded-xl overflow-hidden relative" style={{ height: "100%" }}>
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-primary to-primary-light rounded-xl transition-all duration-500"
                    style={{ height: `${maxHours > 0 ? (day.hours / maxHours) * 100 : 0}%` }}
                  />
                </div>
                <span className={`text-xs font-medium ${i === new Date().getDay() - 1 ? "text-primary" : "text-text-muted"}`}>
                  {day.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Subject Performance from AI */}
        <div className="bg-card-bg rounded-2xl border border-border p-6">
          <h3 className="font-semibold text-text-primary mb-4">Subject Performance</h3>
          <div className="space-y-3">
            {(progressData?.subjectPerformance || []).map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{s.name}</p>
                  <div className="h-1.5 bg-border-light rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full rounded-full ${
                        s.score >= 90 ? "bg-accent-green" : s.score >= 80 ? "bg-primary" : s.score >= 70 ? "bg-accent-orange" : "bg-accent-red"
                      }`}
                      style={{ width: `${s.score}%` }}
                    />
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-sm font-bold text-text-primary">{s.grade}</span>
                  <span className={`block text-[10px] ${
                    s.trend === "up" ? "text-accent-green" : s.trend === "down" ? "text-accent-red" : "text-text-muted"
                  }`}>
                    {s.trend === "up" ? "↑ Improving" : s.trend === "down" ? "↓ Needs work" : "→ Steady"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Insights */}
      {progressData?.insights && progressData.insights.length > 0 && (
        <div className="bg-card-bg rounded-2xl border border-border p-6">
          <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" /> AI Learning Insights
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {progressData.insights.map((insight, i) => (
              <div
                key={i}
                className={`p-4 rounded-xl border ${
                  insight.type === "strength"
                    ? "bg-accent-green/5 border-accent-green/20"
                    : insight.type === "improvement"
                    ? "bg-accent-orange/5 border-accent-orange/20"
                    : "bg-primary/5 border-primary/20"
                }`}
              >
                <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${
                  insight.type === "strength" ? "text-accent-green" : insight.type === "improvement" ? "text-accent-orange" : "text-primary"
                }`}>
                  {insight.type === "strength" ? "Strength" : insight.type === "improvement" ? "Area to Improve" : "Tip"}
                </p>
                <p className="text-sm text-text-primary">{insight.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Goal */}
      {progressData?.weeklyGoal && (
        <div className="bg-card-bg rounded-2xl border border-border p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-text-primary flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> Weekly Goal
            </h3>
            <span className="text-sm font-bold text-primary">
              {progressData.weeklyGoal.completed}/{progressData.weeklyGoal.target} {progressData.weeklyGoal.unit}
            </span>
          </div>
          <div className="h-3 bg-border-light rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent-green rounded-full transition-all duration-700"
              style={{ width: `${Math.min((progressData.weeklyGoal.completed / progressData.weeklyGoal.target) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
