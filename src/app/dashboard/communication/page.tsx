"use client";

import { useState, useEffect } from "react";
import {
  Mic, Target, Trophy, Flame, Crown, BookOpen, Play,
  ArrowRight, ChevronRight, Loader2, Sparkles, Users,
  MessageCircle, Volume2, Lightbulb,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const PRACTICE_SCENARIOS = [
  {
    id: "pitch",
    title: "The Elevator Pitch",
    desc: "Deliver a compelling 60-second pitch about yourself or an idea.",
    icon: Mic,
    difficulty: "Beginner",
    xp: 30,
  },
  {
    id: "negotiation",
    title: "Salary Negotiation",
    desc: "Practice asking for a raise with confidence and tact.",
    icon: Target,
    difficulty: "Intermediate",
    xp: 50,
  },
  {
    id: "conflict",
    title: "Conflict Resolution",
    desc: "De-escalate a heated situation between two colleagues.",
    icon: Users,
    difficulty: "Advanced",
    xp: 70,
  },
  {
    id: "storytelling",
    title: "Storytelling Mastery",
    desc: "Tell a captivating story using structure, emotion, and delivery.",
    icon: BookOpen,
    difficulty: "Intermediate",
    xp: 50,
  },
  {
    id: "persuasion",
    title: "Persuasive Speaking",
    desc: "Convince someone to adopt your perspective on a topic.",
    icon: Lightbulb,
    difficulty: "Advanced",
    xp: 70,
  },
  {
    id: "small-talk",
    title: "The Art of Small Talk",
    desc: "Practice building rapport in casual conversations.",
    icon: MessageCircle,
    difficulty: "Beginner",
    xp: 30,
  },
];

const VINH_GIANG_QUOTES = [
  "Communication is not about being perfect. It's about being real.",
  "Your voice is an instrument. Learn to play it.",
  "The best communicators don't speak at people — they speak with them.",
  "Silence is not the absence of communication. It is communication.",
  "Energy is the most important thing you bring to any conversation.",
];

export default function CommunicationPage() {
  const router = useRouter();
  const [userData, setUserData] = useState<{ level: string; xp: number; streak: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [quote, setQuote] = useState("");

  useEffect(() => {
    setQuote(VINH_GIANG_QUOTES[Math.floor(Math.random() * VINH_GIANG_QUOTES.length)]);

    fetch("/api/user/me")
      .then((r) => r.json())
      .then((d) => {
        setUserData({ level: d.level || "Novice", xp: d.xp || 0, streak: d.streak || 0 });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-8 pb-12">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-card-bg border border-border p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Volume2 className="w-4 h-4 text-primary" />
              </div>
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">Communication Coach</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-text-primary tracking-tight">
              Master the Art of Communication
            </h1>
            <p className="text-text-secondary mt-2 text-sm max-w-lg leading-relaxed">
              Practice real-world scenarios with an AI coach inspired by world-class communicators.
              Get scored on delivery, clarity, empathy, and persuasion.
            </p>
            <div className="mt-4">
              <Link
                href="/dashboard/communication/practice"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-text-primary text-background rounded-xl text-sm font-semibold hover:bg-text-secondary transition-colors"
              >
                <Play className="w-4 h-4" /> Start Practice Session
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center justify-center bg-card-bg border border-border rounded-xl px-4 py-3 min-w-[80px]">
              <Crown className="w-4 h-4 text-primary mb-1" />
              <p className="text-sm font-bold text-text-primary">{userData?.level}</p>
              <p className="text-[10px] text-text-muted uppercase font-medium tracking-wider">Rank</p>
            </div>
            <div className="flex flex-col items-center justify-center bg-card-bg border border-border rounded-xl px-4 py-3 min-w-[80px]">
              <Target className="w-4 h-4 text-secondary mb-1" />
              <p className="text-sm font-bold text-text-primary">{userData?.xp}</p>
              <p className="text-[10px] text-text-muted uppercase font-medium tracking-wider">XP</p>
            </div>
            {(userData?.streak ?? 0) > 0 && (
              <div className="flex flex-col items-center justify-center bg-card-bg border border-border rounded-xl px-4 py-3 min-w-[80px]">
                <Flame className="w-4 h-4 text-accent-orange mb-1" />
                <p className="text-sm font-bold text-text-primary">{userData?.streak}</p>
                <p className="text-[10px] text-text-muted uppercase font-medium tracking-wider">Streak</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inspiration Quote */}
      <div className="bg-card-bg border border-border rounded-xl p-5 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-text-primary italic leading-relaxed">&ldquo;{quote}&rdquo;</p>
          <p className="text-[10px] text-text-muted mt-1.5 font-medium">Communication wisdom</p>
        </div>
      </div>

      {/* Practice Scenarios */}
      <div>
        <h2 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
          <Mic className="w-4 h-4 text-text-muted" /> Practice Scenarios
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PRACTICE_SCENARIOS.map((scenario) => (
            <Link
              key={scenario.id}
              href={`/dashboard/communication/practice?scenario=${scenario.id}`}
              className="group bg-card-bg border border-border rounded-xl p-4 hover:border-primary/20 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/8 flex items-center justify-center group-hover:bg-primary/12 transition-colors">
                  <scenario.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                    scenario.difficulty === "Beginner" ? "bg-accent-green/10 text-accent-green" :
                    scenario.difficulty === "Intermediate" ? "bg-accent-orange/10 text-accent-orange" :
                    "bg-accent-red/10 text-accent-red"
                  }`}>
                    {scenario.difficulty}
                  </span>
                </div>
              </div>
              <h3 className="text-sm font-semibold text-text-primary mb-1">{scenario.title}</h3>
              <p className="text-[11px] text-text-muted leading-relaxed mb-3">{scenario.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-primary font-bold">+{scenario.xp} XP</span>
                <ChevronRight className="w-3.5 h-3.5 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Core Skills Section */}
      <div>
        <h2 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-text-muted" /> Core Skills You&apos;ll Build
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { skill: "Active Listening", desc: "Hear what's really being said" },
            { skill: "Vocal Delivery", desc: "Pace, tone, and emphasis" },
            { skill: "Body Language", desc: "Non-verbal communication cues" },
            { skill: "Persuasion", desc: "Influence with integrity" },
            { skill: "Conflict Resolution", desc: "Navigate difficult conversations" },
            { skill: "Storytelling", desc: "Structure compelling narratives" },
          ].map((s) => (
            <div key={s.skill} className="bg-card-bg border border-border rounded-xl p-4">
              <h3 className="text-xs font-semibold text-text-primary mb-0.5">{s.skill}</h3>
              <p className="text-[10px] text-text-muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
