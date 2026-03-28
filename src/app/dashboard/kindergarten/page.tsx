"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Star, Smile, Sparkles, Puzzle, Music, Palette, CheckCircle2,
  BookOpen, Loader2, Flame, Award, Zap,
} from "lucide-react";

interface Course {
  name: string;
  icon: string;
  color: string;
  topics: { name: string; completed: boolean; locked: boolean }[];
}

export default function KindergartenDashboard() {
  const [userName, setUserName] = useState("Friend");
  const [userStreak, setUserStreak] = useState(0);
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
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  const firstName = userName.split(" ")[0];

  // Map courses to fun activities
  const activityIcons = [Sparkles, Palette, Music, Puzzle, BookOpen, Star];
  const activityBgs = ["bg-purple-500", "bg-pink-500", "bg-blue-500", "bg-orange-500", "bg-green-500", "bg-red-500"];
  const activityTexts = ["Let's learn!", "Colors are fun!", "Sing along!", "Match the shapes!", "Read together!", "You're a star!"];

  const funActivities = courses.slice(0, 4).map((course, i) => ({
    label: course.name,
    icon: activityIcons[i % activityIcons.length],
    href: `/dashboard/ai-tutor?subject=${encodeURIComponent(course.name)}`,
    bg: activityBgs[i % activityBgs.length],
    text: activityTexts[i % activityTexts.length],
  }));

  // Add story time as extra activity
  funActivities.push({
    label: "AI Tutor",
    icon: Sparkles,
    href: "/dashboard/ai-tutor",
    bg: "bg-violet-500",
    text: "Read magic tales!",
  });

  // Build daily missions from actual course topics
  const dailyMissions = courses.slice(0, 3).map((c) => {
    const nextTopic = c.topics.find((t) => !t.completed && !t.locked);
    return {
      goal: nextTopic ? nextTopic.name : `Review ${c.name}`,
      done: !nextTopic,
    };
  });

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto space-y-8">

      {/* Big Welcome Plate */}
      <div className="bg-gradient-to-r from-sky-400 to-indigo-500 rounded-3xl p-8 lg:p-10 shadow-2xl relative overflow-hidden text-center text-white border-4 border-white/20">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400 rounded-full blur-[80px] opacity-40 mix-blend-overlay" />
        <Smile className="w-16 h-16 mx-auto mb-3 text-yellow-300 drop-shadow-lg" />
        <h1 className="text-4xl lg:text-5xl font-black drop-shadow-md">Hello, {firstName}!</h1>
        <p className="text-xl mt-3 font-bold opacity-90 drop-shadow-sm">Ready to play and learn today?</p>

        {/* Fun stats */}
        <div className="flex justify-center gap-4 mt-6">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-300" />
            <span className="font-bold">{userStreak} days</span>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-300" />
            <span className="font-bold">{userXp} stars</span>
          </div>
        </div>
      </div>

      {/* Fun Activity Buttons - from AI curriculum */}
      <div className="grid grid-cols-2 gap-4 lg:gap-6">
        {funActivities.map((act, i) => (
          <Link
            key={i}
            href={act.href}
            className={`${act.bg} rounded-3xl p-6 lg:p-8 transform hover:scale-105 transition-transform duration-300 shadow-[0_8px_24px_rgba(0,0,0,0.25)] border-4 border-white/20 relative group`}
          >
            <act.icon className="w-12 h-12 lg:w-16 lg:h-16 text-white mb-3 drop-shadow-md group-hover:animate-bounce" />
            <h2 className="text-2xl lg:text-3xl font-black text-white drop-shadow-md">{act.label}</h2>
            <p className="text-base lg:text-lg text-white/90 font-bold mt-1">{act.text}</p>
          </Link>
        ))}
      </div>

      {/* Daily Gold Stars - from course progress */}
      <div className="bg-card-bg rounded-3xl p-6 lg:p-8 border-4 border-dashed border-amber-500/40 flex flex-col items-center">
        <h2 className="text-2xl lg:text-3xl font-black text-amber-400 flex items-center gap-3 mb-6">
          <Star className="w-8 h-8 fill-amber-400" /> Today&apos;s Gold Stars!
        </h2>
        <div className="w-full max-w-lg space-y-3">
          {dailyMissions.map((mission, i) => (
            <div key={i} className={`flex items-center gap-4 p-4 lg:p-5 rounded-2xl ${mission.done ? "bg-accent-green/10 border-accent-green/30" : "bg-surface border-border"} border-2 transition-colors`}>
              {mission.done ? (
                <CheckCircle2 className="w-8 h-8 text-accent-green flex-shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-full border-4 border-border flex-shrink-0" />
              )}
              <span className={`text-lg lg:text-xl font-bold ${mission.done ? "text-accent-green line-through" : "text-text-primary"}`}>
                {mission.goal}
              </span>
            </div>
          ))}
          {dailyMissions.length === 0 && (
            <p className="text-text-muted text-center text-lg font-medium py-4">Loading your missions...</p>
          )}
        </div>
      </div>
    </div>
  );
}
