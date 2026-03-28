"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, Play, CheckCircle2, Lock, ArrowRight, Ear, Speech, Megaphone, 
  Mail, ShieldAlert, UserCheck, MessageCircleHeart, RefreshCcw
} from "lucide-react";
import Link from "next/link";

const modules = [
  { id: 1, title: "Active Listening", icon: Ear, color: "from-blue-500 to-sky-400", locked: false, completed: true, xp: 50 },
  { id: 2, title: "Assertive Communication", icon: Speech, color: "from-emerald-500 to-teal-400", locked: false, completed: false, xp: 80 },
  { id: 3, title: "Public Speaking", icon: Megaphone, color: "from-orange-500 to-amber-400", locked: false, completed: false, xp: 120 },
  { id: 4, title: "Professional Email Writing", icon: Mail, color: "from-violet-500 to-purple-400", locked: false, completed: false, xp: 60 },
  { id: 5, title: "Conflict Resolution", icon: ShieldAlert, color: "from-rose-500 to-pink-400", locked: true, completed: false, xp: 150 },
  { id: 6, title: "Non-Verbal Communication", icon: UserCheck, color: "from-indigo-500 to-blue-400", locked: true, completed: false, xp: 70 },
  { id: 7, title: "Small Talk & Networking", icon: MessageCircleHeart, color: "from-cyan-500 to-sky-400", locked: true, completed: false, xp: 90 },
  { id: 8, title: "Feedback Masters", icon: RefreshCcw, color: "from-fuchsia-500 to-pink-400", locked: true, completed: false, xp: 100 },
];

export default function LessonsLibrary() {
  const [activeModule, setActiveModule] = useState<number | null>(null);

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-12 pb-24">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <Link href="/dashboard/communication" className="text-sm font-bold text-slate-500 hover:text-white transition-colors mb-2 inline-flex items-center gap-2">
            Dashboard / <span className="text-primary">Library</span>
          </Link>
          <h1 className="text-3xl lg:text-4xl font-black text-white flex items-center gap-3">
            <BookOpen className="text-primary w-8 h-8" />
            Curriculum Library
          </h1>
          <p className="text-slate-400 mt-3 text-lg max-w-2xl">
            Structured theoretical foundation courses engineered to boost your baseline communication skills before you hit the practice arena.
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {modules.map((mod, i) => (
          <motion.div
            key={mod.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`relative p-6 rounded-3xl border transition-all duration-300 group overflow-hidden ${
              mod.locked 
              ? "bg-zinc-900/30 border-white/5 opacity-70" 
              : "bg-zinc-900/80 border-white/10 hover:border-primary/50 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)] cursor-pointer"
            }`}
          >
            {/* Background Glow */}
            {!mod.locked && (
              <div className={`absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-br ${mod.color} rounded-full blur-[50px] opacity-10 group-hover:opacity-20 transition-opacity`} />
            )}

            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                mod.locked ? "bg-zinc-800 text-slate-500" : `bg-gradient-to-br ${mod.color} text-white`
              }`}>
                <mod.icon className="w-6 h-6" />
              </div>
              
              {mod.locked ? (
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-slate-500 border border-white/5">
                  <Lock className="w-4 h-4" />
                </div>
              ) : mod.completed ? (
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              ) : (
                <div className="px-3 py-1 rounded-full bg-zinc-800/80 text-xs font-bold text-slate-300 border border-white/10 flex items-center gap-1">
                  <span className="text-primary">+{mod.xp}</span> XP
                </div>
              )}
            </div>

            <h3 className={`text-lg font-bold mb-2 relative z-10 ${mod.locked ? "text-slate-500" : "text-white"}`}>
              {mod.title}
            </h3>
            
            <p className="text-slate-400 text-sm mb-6 relative z-10">
              Module {mod.id} • {mod.locked ? "Prerequisites Unmet" : mod.completed ? "Mastered" : "Ready to Learn"}
            </p>

            <div className="relative z-10">
              <button 
                disabled={mod.locked}
                className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  mod.locked 
                  ? "bg-zinc-800/50 text-slate-600" 
                  : mod.completed
                    ? "bg-zinc-800 hover:bg-zinc-700 text-white border border-white/5"
                    : "bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20"
                }`}
              >
                {mod.locked ? "Locked" : mod.completed ? "Review Notes" : <><Play className="w-4 h-4 fill-current" /> Start Course</>}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
