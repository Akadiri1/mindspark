"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit, BookOpen, PenLine, FileUp, Flame, Sparkles, Zap, Award,
  Search, ArrowRight, Loader2, Clock, TrendingUp, Lightbulb, Compass,
  Code, Globe, Calculator, Palette, Music, Heart, Microscope, Atom,
  MessageSquare, History, ChevronRight, Play, Star, Target, Trophy,
  Notebook, Calendar, PenTool,
} from "lucide-react";

/* ─── Explore Categories ─── */
const EXPLORE_CATEGORIES = [
  { label: "Mathematics", desc: "Numbers & Logic", icon: Calculator, query: "Mathematics" },
  { label: "Science", desc: "Discover & Experiment", icon: Microscope, query: "Science" },
  { label: "Coding", desc: "Build & Create", icon: Code, query: "Programming" },
  { label: "Languages", desc: "Speak & Connect", icon: Globe, query: "English Language" },
  { label: "Art & Design", desc: "Express & Imagine", icon: Palette, query: "Art and Design" },
  { label: "Music", desc: "Rhythm & Melody", icon: Music, query: "Music Theory" },
  { label: "History", desc: "Past & Present", icon: BookOpen, query: "World History" },
  { label: "Health", desc: "Body & Mind", icon: Heart, query: "Health and Wellness" },
];

const AI_SUGGESTIONS = [
  "How do black holes work?",
  "Teach me basic Python programming",
  "Explain photosynthesis simply",
  "Help me understand fractions",
  "What caused World War II?",
  "How to draw perspective art",
  "Basics of music chords",
  "How does the human heart work?",
  "Teach me Spanish greetings",
  "What is artificial intelligence?",
  "How do volcanoes erupt?",
  "Explain the solar system",
];

const QUICK_ACTIONS = [
  {
    href: "/dashboard/ai-tutor",
    icon: BrainCircuit,
    label: "AI Tutor",
    desc: "Get personalized lessons on any topic",
  },
  {
    href: "/dashboard/writing",
    icon: PenTool,
    label: "Writing",
    desc: "Write assignments with effort tracking",
  },
  {
    href: "/dashboard/documents",
    icon: FileUp,
    label: "Documents",
    desc: "Upload files and learn from them",
  },
  {
    href: "/dashboard/notes",
    icon: Notebook,
    label: "Notes",
    desc: "Organize your learning notes",
  },
];

/* ─── Stagger helpers ─── */
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function LearnDashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState("Learner");
  const [userStreak, setUserStreak] = useState(0);
  const [userLevel, setUserLevel] = useState("Novice");
  const [userXp, setUserXp] = useState(0);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentTopics, setRecentTopics] = useState<{ title: string; subject: string; date: string }[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const shuffled = [...AI_SUGGESTIONS].sort(() => Math.random() - 0.5);
    setSuggestions(shuffled.slice(0, 3));
  }, []);

  useEffect(() => {
    fetch("/api/user/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.name) setUserName(data.name);
        if (data.streak) setUserStreak(data.streak);
        if (data.level) setUserLevel(data.level);
        if (data.xp !== undefined) setUserXp(data.xp);
        if (data.profilePicture) setProfilePicture(data.profilePicture);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    fetch("/api/user/recent-topics")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setRecentTopics(data.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const startLearning = (topic: string) => {
    if (!topic.trim()) return;
    router.push(`/dashboard/ai-tutor?topic=${encodeURIComponent(topic.trim())}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startLearning(searchQuery);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const firstName = userName.split(" ")[0];
  const timeOfDay = new Date().getHours();
  const greeting = timeOfDay < 12 ? "Good morning" : timeOfDay < 17 ? "Good afternoon" : "Good evening";
  const xpForNextLevel = Math.max(((Math.floor(userXp / 100) + 1) * 100), 100);
  const xpProgress = Math.min((userXp / xpForNextLevel) * 100, 100);

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6 lg:space-y-8 pb-8">

      {/* ── Hero Section ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl bg-card-bg border border-border p-6 lg:p-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Profile Picture */}
            <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 border-2 border-border">
              {profilePicture ? (
                <img src={profilePicture} alt={userName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                  {firstName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted mb-1">
                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              </p>
              <h1 className="text-2xl lg:text-3xl font-bold text-text-primary tracking-tight">
                {greeting}, {firstName}
              </h1>
              <p className="text-text-secondary mt-1 text-sm lg:text-base">
                What would you like to explore today?
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 lg:gap-6">
            {userStreak > 0 && (
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-accent-orange/10 flex items-center justify-center">
                  <Flame className="w-4 h-4 text-accent-orange" />
                </div>
                <div>
                  <p className="text-[10px] text-text-muted leading-none uppercase tracking-wide font-medium">Streak</p>
                  <p className="text-sm font-bold text-text-primary leading-tight">{userStreak}d</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Trophy className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-[10px] text-text-muted leading-none uppercase tracking-wide font-medium">Level</p>
                <p className="text-sm font-bold text-text-primary leading-tight">{userLevel}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-secondary/10 flex items-center justify-center">
                <Zap className="w-4 h-4 text-secondary" />
              </div>
              <div>
                <p className="text-[10px] text-text-muted leading-none uppercase tracking-wide font-medium">XP</p>
                <p className="text-sm font-bold text-text-primary leading-tight">{userXp}</p>
              </div>
            </div>
          </div>
        </div>

        {/* XP Progress bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-[10px] text-text-muted mb-1.5 uppercase tracking-wide font-medium">
            <span>Level {userLevel}</span>
            <span>{userXp} / {xpForNextLevel} XP</span>
          </div>
          <div className="h-1.5 bg-border rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
              className="h-full bg-primary rounded-full"
            />
          </div>
        </div>
      </motion.div>

      {/* ── Search Bar ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <form onSubmit={handleSearchSubmit} className="relative">
          <div
            className={`relative rounded-2xl overflow-hidden transition-all duration-300 ${
              searchFocused
                ? "shadow-[0_0_0_1.5px_rgba(139,92,246,0.4),0_8px_30px_rgba(139,92,246,0.08)]"
                : "shadow-sm"
            }`}
          >
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <Search className={`w-4.5 h-4.5 transition-colors ${searchFocused ? "text-primary" : "text-text-muted"}`} />
            </div>
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              placeholder="Ask anything... e.g. &quot;Teach me about black holes&quot;"
              className="w-full bg-card-bg border border-border text-text-primary pl-12 pr-14 py-4 text-sm outline-none placeholder:text-text-muted/50 font-medium rounded-2xl"
            />
            <button
              type="submit"
              disabled={!searchQuery.trim()}
              className="absolute inset-y-0 right-2 my-2 px-3.5 bg-primary hover:bg-primary-dark disabled:opacity-20 disabled:cursor-not-allowed rounded-xl flex items-center justify-center text-white transition-all"
            >
              <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Quick Suggestions */}
          <AnimatePresence>
            {searchFocused && !searchQuery && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute top-full mt-2 w-full bg-card-bg border border-border rounded-xl shadow-lg overflow-hidden z-50"
              >
                <div className="px-4 py-2 border-b border-border">
                  <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
                    <Lightbulb className="w-3 h-3" /> Suggestions
                  </p>
                </div>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onMouseDown={() => startLearning(s)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left hover:bg-surface-hover transition-colors border-b border-border/40 last:border-0"
                  >
                    <BrainCircuit className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    <span className="text-text-primary font-medium text-xs">{s}</span>
                    <ArrowRight className="w-3 h-3 text-text-muted ml-auto" />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </motion.div>

      {/* ── Continue Learning (only if recent topics exist) ── */}
      {recentTopics.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Clock className="w-4 h-4 text-text-muted" /> Continue Learning
            </h2>
            <Link href="/dashboard/progress" className="text-xs font-medium text-text-muted hover:text-primary transition-colors flex items-center gap-0.5">
              View all <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {recentTopics.map((topic, i) => (
              <motion.button
                key={topic.title}
                onClick={() => startLearning(topic.title)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                className="group flex items-center gap-3 p-3.5 bg-card-bg border border-border rounded-xl hover:border-primary/20 hover:shadow-sm transition-all text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/8 flex items-center justify-center flex-shrink-0">
                  <Play className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-semibold text-text-primary truncate">{topic.title}</h3>
                  <p className="text-[10px] text-text-muted truncate">{topic.subject}</p>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-text-muted ml-auto opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Quick Actions ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-text-muted" /> Quick Actions
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="group rounded-xl p-4 bg-card-bg border border-border hover:border-primary/20 hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/8 flex items-center justify-center mb-3 group-hover:bg-primary/12 transition-colors">
                <action.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-text-primary text-sm">{action.label}</h3>
              <p className="text-[11px] mt-0.5 text-text-muted leading-snug">{action.desc}</p>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* ── Explore Topics ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <Compass className="w-4 h-4 text-text-muted" /> Explore Topics
          </h2>
        </div>
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          {EXPLORE_CATEGORIES.map((cat) => (
            <motion.button
              key={cat.label}
              variants={item}
              onClick={() => startLearning(cat.query)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="group relative overflow-hidden rounded-xl p-4 bg-card-bg border border-border hover:border-primary/20 hover:shadow-sm transition-all text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/8 flex items-center justify-center mb-3 group-hover:bg-primary/12 transition-colors">
                <cat.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-text-primary text-sm">{cat.label}</h3>
              <p className="text-[11px] text-text-muted mt-0.5">{cat.desc}</p>
              <ChevronRight className="absolute top-4 right-3 w-3.5 h-3.5 text-text-muted opacity-0 group-hover:opacity-100 transition-all" />
            </motion.button>
          ))}
        </motion.div>
      </motion.div>

      {/* ── AI Tip Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="bg-card-bg border border-border rounded-xl p-4 lg:p-5 flex items-start gap-3"
      >
        <div className="w-9 h-9 rounded-lg bg-primary/8 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h3 className="text-xs font-semibold text-text-primary mb-0.5">Powered by AI</h3>
          <p className="text-[11px] text-text-muted leading-relaxed">
            Tell the AI what you want to learn — it creates lessons, quizzes, and follow-ups tailored to you.
            The more you learn, the smarter your suggestions become.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
