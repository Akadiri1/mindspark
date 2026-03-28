"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, GraduationCap, Users, Mail, Lock,
  User as UserIcon, Sparkles, Check,
  Eye, EyeOff, Star, ShieldCheck, Zap
} from "lucide-react";
import MindSparkLogo from "@/components/MindSparkLogo";

/* ─── Password Strength ─── */
function getPasswordStrength(pw: string) {
  let score = 0;
  const checks = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    number: /[0-9]/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
  if (checks.length) score++;
  if (checks.upper) score++;
  if (checks.number) score++;
  if (checks.special) score++;

  const levels = [
    { label: "", color: "transparent", width: "0%" },
    { label: "Weak", color: "#ef4444", width: "25%" },
    { label: "Fair", color: "#f97316", width: "50%" },
    { label: "Good", color: "#eab308", width: "75%" },
    { label: "Strong", color: "#10b981", width: "100%" },
  ];
  return { ...levels[score], checks, score };
}

/* ─── Floating Shape ─── */
function FloatingShape({ className, delay = 0, duration = 6, style }: {
  className?: string; delay?: number; duration?: number; style?: React.CSSProperties;
}) {
  return (
    <motion.div
      animate={{ y: [0, -16, 0], rotate: [0, 6, -3, 0], scale: [1, 1.05, 1] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
      className={className}
      style={style}
    />
  );
}

/* ═══════════════════════════════════════════════════════ */
/* ─── Main Signup Page (Single Step)                  ─── */
/* ═══════════════════════════════════════════════════════ */
export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verificationLink, setVerificationLink] = useState("");

  const pwStrength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!name || !email || !password) { setError("Please fill in all required fields."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (!response.ok) { setError(data.error || "Failed to create account."); setIsLoading(false); return; }
      // Auto-redirect to dashboard (session is already created)
      window.location.href = "/dashboard";
      return;
    } catch { setError("A networking error occurred. Please try again."); setIsLoading(false); }
  };

  return (
    <div className="h-screen flex relative overflow-hidden" style={{ background: "#06060f" }}>

      {/* ── Ambient Background ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0" style={{
          background: `
            radial-gradient(ellipse 60% 50% at 80% 50%, rgba(124,58,237,0.1) 0%, transparent 100%),
            radial-gradient(ellipse 50% 60% at 20% 30%, rgba(14,165,233,0.06) 0%, transparent 100%),
            radial-gradient(ellipse 40% 40% at 40% 80%, rgba(236,72,153,0.05) 0%, transparent 100%)`
        }} />
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }} />
      </div>

      {/* ── Floating Shapes ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <FloatingShape delay={0} duration={8} className="absolute top-[10%] right-[10%] w-20 h-20 opacity-[0.06]"
          style={{ background: "linear-gradient(135deg, #7c3aed, #a78bfa)", clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }} />
        <FloatingShape delay={3} duration={10} className="absolute bottom-[15%] left-[15%] w-28 h-28 rounded-full opacity-[0.05]"
          style={{ border: "2px dashed rgba(14,165,233,0.4)" }} />
        <FloatingShape delay={1.5} duration={5} className="absolute top-[55%] right-[25%] w-3 h-3 rounded-full opacity-15"
          style={{ background: "#ec4899" }} />
        <FloatingShape delay={4} duration={7} className="absolute top-[25%] left-[8%] w-10 h-10 opacity-[0.05]"
          style={{ background: "linear-gradient(135deg, #0ea5e9, #38bdf8)", clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)" }} />
      </div>

      {/* ── LEFT: ILLUSTRATION PANEL ── */}
      <div className="hidden lg:flex w-[44%] sticky top-0 h-screen relative overflow-hidden flex-col justify-center items-center px-8 xl:px-12 py-8"
        style={{ borderRight: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 40% 50%, rgba(124,58,237,0.1) 0%, transparent 60%)" }} />
        {/* Logo */}
        <div className="absolute top-6 left-8 flex items-center gap-3 z-10">
          <MindSparkLogo size={36} rounded="xl" glow />
          <span className="font-black text-white text-lg tracking-tight">MindSpark</span>
        </div>

        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="relative z-10 w-full max-w-[360px] mt-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 text-xs font-bold text-pink-300"
            style={{ background: "rgba(236,72,153,0.12)", border: "1px solid rgba(236,72,153,0.2)" }}>
            <Sparkles className="w-3.5 h-3.5" /> Join 50,000+ learners
          </div>
          <h2 className="text-2xl xl:text-3xl font-black text-white leading-[1.1] mb-3">
            Start your <span className="text-violet-400">learning adventure</span>
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-5">
            AI-powered lessons, interactive stories, and real-time progress tracking — learn anything, anytime.
          </p>
          {[
            { icon: Zap, title: "Adaptive AI Tutor", sub: "Learns your strengths and gaps", color: "text-violet-400", bg: "rgba(124,58,237,0.12)" },
            { icon: Star, title: "Gamified Progress", sub: "Badges, streaks & leaderboards", color: "text-amber-400", bg: "rgba(245,158,11,0.12)" },
            { icon: Users, title: "Community", sub: "Learn with others worldwide", color: "text-sky-400", bg: "rgba(14,165,233,0.12)" },
            { icon: ShieldCheck, title: "Safe & Private", sub: "End-to-end encrypted data", color: "text-emerald-400", bg: "rgba(16,185,129,0.12)" },
          ].map((item, i) => (
            <motion.div key={item.title} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
              className="flex items-center gap-3 p-3 rounded-2xl border border-white/6 mb-2"
              style={{ background: "rgba(255,255,255,0.03)" }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: item.bg }}>
                <item.icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{item.title}</p>
                <p className="text-slate-500 text-xs">{item.sub}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-8 right-8 opacity-10">
          <Star className="w-10 h-10 text-pink-400" fill="currentColor" />
        </motion.div>
      </div>

      {/* ── RIGHT: FORM PANEL ── */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-6 relative z-10">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[480px] mx-auto flex flex-col max-h-[calc(100vh-48px)]">

          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center gap-3 mb-4 flex-shrink-0">
            <MindSparkLogo size={36} rounded="xl" glow />
            <span className="font-black text-white text-lg tracking-tight">MindSpark</span>
          </div>

          {/* Glassmorphism Card — scrollable */}
          <div className="rounded-3xl p-6 sm:p-7 relative overflow-y-auto custom-scrollbar" style={{
            background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 0 0 1px rgba(124,58,237,0.08), 0 20px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
          }}>
            <div className="absolute inset-0 pointer-events-none rounded-3xl"
              style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(236,72,153,0.06) 0%, transparent 60%)" }} />

            {/* Heading */}
            <div className="mb-4 relative">
              <h1 className="text-2xl font-black text-white mb-1 tracking-tight">Create account</h1>
              <p className="text-slate-400 text-sm">Join MindSpark and start learning smarter.</p>
            </div>

            {/* Alerts */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div key="error" initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }} className="mb-4 p-4 rounded-2xl flex items-start gap-3"
                  style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  <span className="text-red-400 text-lg leading-none mt-0.5">⚠</span>
                  <p className="text-red-400 text-sm font-medium">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {success ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="mb-4 p-6 rounded-2xl text-center"
                style={{ background: "rgba(14,165,233,0.08)", border: "1px solid rgba(14,165,233,0.2)" }}>
                <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ background: "rgba(14,165,233,0.15)" }}>
                  <Mail className="w-6 h-6 text-sky-400" />
                </div>
                <p className="text-sky-300 text-sm font-medium leading-relaxed mb-5">{success}</p>
                {verificationLink && (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => (window.location.href = verificationLink)}
                    className="w-full py-3 rounded-xl text-white font-bold text-sm"
                    style={{ background: "linear-gradient(135deg, #0ea5e9, #0284c7)" }}>
                    Verify Email Now
                  </motion.button>
                )}
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="relative">
                <div className="space-y-3">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Full Name
                    </label>
                    <div className="relative group">
                      <div className="relative rounded-2xl overflow-hidden transition-all duration-300"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <UserIcon className="h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors duration-300" />
                        </div>
                        <input id="signup-name" type="text" placeholder="Your full name"
                          value={name} onChange={(e) => setName(e.target.value)}
                          className="w-full !bg-transparent text-white pl-11 pr-4 py-3 text-sm outline-none placeholder:text-slate-600 font-medium !border-0 !shadow-none auth-input" />
                      </div>
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email</label>
                    <div className="relative group">
                      <div className="relative rounded-2xl overflow-hidden transition-all duration-300"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Mail className="h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors duration-300" />
                        </div>
                        <input id="signup-email" type="email" placeholder="your@email.com"
                          value={email} onChange={(e) => setEmail(e.target.value)}
                          className="w-full !bg-transparent text-white pl-11 pr-4 py-3 text-sm outline-none placeholder:text-slate-600 font-medium !border-0 !shadow-none auth-input" />
                      </div>
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
                    <div className="relative group">
                      <div className="relative rounded-2xl overflow-hidden transition-all duration-300"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors duration-300" />
                        </div>
                        <input id="signup-password" type={showPassword ? "text" : "password"} placeholder="Create a strong password"
                          value={password} onChange={(e) => setPassword(e.target.value)}
                          className="w-full !bg-transparent text-white pl-11 pr-12 py-3 text-sm outline-none placeholder:text-slate-600 font-medium !border-0 !shadow-none auth-input" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors">
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Password Strength */}
                    {password.length > 0 && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Strength</span>
                          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: pwStrength.color }}>{pwStrength.label}</span>
                        </div>
                        <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                          <motion.div className="h-full rounded-full" animate={{ width: pwStrength.width }}
                            transition={{ duration: 0.3, ease: "easeOut" }} style={{ background: pwStrength.color }} />
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
                          {[{ key: "length", label: "8+ chars" }, { key: "upper", label: "Uppercase" },
                            { key: "number", label: "Number" }, { key: "special", label: "Special" }].map((c) => (
                            <span key={c.key} className="text-[10px] font-medium flex items-center gap-1"
                              style={{ color: pwStrength.checks[c.key as keyof typeof pwStrength.checks] ? "#10b981" : "#475569" }}>
                              {pwStrength.checks[c.key as keyof typeof pwStrength.checks]
                                ? <Check className="w-2.5 h-2.5" />
                                : <span className="w-2.5 h-2.5 rounded-full border border-slate-700 inline-block" />}
                              {c.label}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Confirm Password</label>
                    <div className="relative group">
                      <div className="relative rounded-2xl overflow-hidden transition-all duration-300"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors duration-300" />
                        </div>
                        <input id="signup-confirm-password" type={showConfirmPassword ? "text" : "password"} placeholder="Re-enter your password"
                          value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full !bg-transparent text-white pl-11 pr-12 py-3 text-sm outline-none placeholder:text-slate-600 font-medium !border-0 !shadow-none auth-input" />
                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors">
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    {confirmPassword.length > 0 && password !== confirmPassword && (
                      <p className="text-red-400 text-[11px] font-medium mt-1.5">Passwords do not match</p>
                    )}
                    {confirmPassword.length > 0 && password === confirmPassword && (
                      <p className="text-emerald-400 text-[11px] font-medium mt-1.5 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Passwords match
                      </p>
                    )}
                  </div>
                </div>

                {/* Submit */}
                <motion.button type="submit" disabled={isLoading}
                  whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
                  className="w-full py-3.5 rounded-2xl text-white font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 mt-4 transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6, #0ea5e9)", boxShadow: "0 8px 32px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.15)" }}>
                  {isLoading
                    ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin relative z-10" />
                    : <span className="relative z-10 flex items-center gap-2">Create Account <ArrowRight className="w-4 h-4" /></span>}
                </motion.button>
              </form>
            )}

            <p className="mt-4 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/auth/login" className="text-violet-400 hover:text-violet-300 font-semibold transition-colors">Sign in</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
