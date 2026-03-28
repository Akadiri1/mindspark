"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, Mail, Lock, Eye, EyeOff,
  Quote, Star, ChevronLeft, ChevronRight
} from "lucide-react";
import MindSparkLogo from "@/components/MindSparkLogo";

/* ─── Testimonials ─── */
const testimonials = [
  {
    quote: "MindSpark completely changed how I study. The AI tutor helped me raise my math grade from C to A+ in just two months!",
    name: "Amara O.",
    school: "Federal Government College, Lagos",
    avatar: "🧑🏾‍🎓",
  },
  {
    quote: "The live classrooms feel like sitting with a real tutor. I've never been more confident heading into exams.",
    name: "David K.",
    school: "Lincoln High School, California",
    avatar: "👨🏻‍🎓",
  },
  {
    quote: "As a parent, the progress dashboard gives me peace of mind. I always know exactly where my daughter stands.",
    name: "Ngozi E.",
    school: "Parent of 2 students",
    avatar: "👩🏾‍💼",
  },
];

const stats = [
  { value: "50K+", label: "Active Students" },
  { value: "1,200+", label: "Lessons Available" },
  { value: "98%", label: "Pass Rate" },
];

/* ─── Floating Shape Component ─── */
function FloatingShape({
  className,
  delay = 0,
  duration = 6,
  style,
}: {
  className?: string;
  delay?: number;
  duration?: number;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      animate={{
        y: [0, -18, 0],
        rotate: [0, 8, -4, 0],
        scale: [1, 1.06, 1],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
      className={className}
      style={style}
    />
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("msg") === "verify_email") {
      setSuccess("Account verified! Please log in below.");
    }
  }, []);

  /* Auto-cycle testimonials */
  useEffect(() => {
    const timer = setInterval(() => {
      setTestimonialIdx((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email || !password) {
      setError("Please complete all required fields.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Invalid credentials. Please try again.");
        setIsLoading(false);
        return;
      }
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 500);
    } catch {
      setError("A networking error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const nextTestimonial = () => setTestimonialIdx((p) => (p + 1) % testimonials.length);
  const prevTestimonial = () => setTestimonialIdx((p) => (p - 1 + testimonials.length) % testimonials.length);

  return (
    <div className="h-screen flex relative overflow-hidden" style={{ background: "#06060f" }}>

      {/* ── Ambient Background ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Main gradient mesh */}
        <div className="absolute inset-0" style={{
          background: `
            radial-gradient(ellipse 60% 50% at 20% 50%, rgba(124,58,237,0.12) 0%, transparent 100%),
            radial-gradient(ellipse 50% 60% at 80% 30%, rgba(14,165,233,0.08) 0%, transparent 100%),
            radial-gradient(ellipse 40% 40% at 60% 80%, rgba(236,72,153,0.06) 0%, transparent 100%)
          `
        }} />

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }} />
      </div>

      {/* ── Floating Geometric Shapes ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Hexagon */}
        <FloatingShape
          delay={0}
          duration={7}
          className="absolute top-[15%] left-[8%] w-16 h-16 opacity-[0.07]"
          style={{
            background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
            clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
          }}
        />
        {/* Dotted ring */}
        <FloatingShape
          delay={2}
          duration={9}
          className="absolute bottom-[20%] left-[12%] w-24 h-24 rounded-full opacity-[0.06]"
          style={{
            border: "2px dashed rgba(124,58,237,0.5)",
          }}
        />
        {/* Small circle */}
        <FloatingShape
          delay={1}
          duration={5}
          className="absolute top-[60%] left-[25%] w-4 h-4 rounded-full opacity-[0.15]"
          style={{ background: "#7c3aed" }}
        />
        {/* Triangle */}
        <FloatingShape
          delay={3}
          duration={8}
          className="absolute top-[30%] right-[15%] w-12 h-12 opacity-[0.05]"
          style={{
            clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)",
            background: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
          }}
        />
        {/* Large ring */}
        <FloatingShape
          delay={1.5}
          duration={10}
          className="absolute bottom-[10%] right-[20%] w-32 h-32 rounded-full opacity-[0.04]"
          style={{ border: "2px solid rgba(14,165,233,0.4)" }}
        />
        {/* Small dot */}
        <FloatingShape
          delay={4}
          duration={4}
          className="absolute top-[20%] right-[35%] w-2 h-2 rounded-full opacity-20"
          style={{ background: "#ec4899" }}
        />
        {/* Diamond */}
        <FloatingShape
          delay={2.5}
          duration={6}
          className="absolute bottom-[35%] right-[8%] w-8 h-8 opacity-[0.06]"
          style={{
            background: "linear-gradient(135deg, #ec4899, #f472b6)",
            clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
          }}
        />
      </div>

      {/* ── LEFT: FORM PANEL ── */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 sm:px-12 lg:px-16 relative z-10 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[440px]"
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <MindSparkLogo size={44} rounded="2xl" glow />
            <span className="text-2xl font-black text-white tracking-tight">MindSpark</span>
          </div>

          {/* Glassmorphism Card */}
          <div
            className="rounded-3xl p-6 sm:p-8 relative overflow-hidden"
            style={{
              background: "rgba(255,255,255,0.03)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: `
                0 0 0 1px rgba(124,58,237,0.1),
                0 20px 60px rgba(0,0,0,0.4),
                inset 0 1px 0 rgba(255,255,255,0.05)
              `,
            }}
          >
            {/* Card inner glow */}
            <div className="absolute inset-0 pointer-events-none rounded-3xl" style={{
              background: "radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.08) 0%, transparent 60%)",
            }} />

            {/* Heading */}
            <div className="mb-6 relative">
              <h1 className="text-3xl sm:text-4xl font-black text-white mb-2 tracking-tight leading-tight">
                Welcome back
              </h1>
              <p className="text-slate-400 text-sm">
                Sign in to continue your learning journey.
              </p>
            </div>

            {/* Alerts */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  className="mb-6 p-4 rounded-2xl flex items-start gap-3"
                  style={{
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.2)",
                  }}
                >
                  <span className="text-red-400 text-lg leading-none mt-0.5">⚠</span>
                  <p className="text-red-400 text-sm font-medium">{error}</p>
                </motion.div>
              )}
              {success && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  className="mb-6 p-4 rounded-2xl flex items-start gap-3"
                  style={{
                    background: "rgba(16,185,129,0.1)",
                    border: "1px solid rgba(16,185,129,0.2)",
                  }}
                >
                  <span className="text-emerald-400 text-lg leading-none mt-0.5">✓</span>
                  <p className="text-emerald-400 text-sm font-medium">{success}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 relative">
              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative group">
                  <div
                    className="relative rounded-2xl overflow-hidden transition-all duration-300"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors duration-300" />
                    </div>
                    <input
                      id="login-email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full !bg-transparent text-white pl-11 pr-4 py-4 text-sm outline-none placeholder:text-slate-600 font-medium !border-0 !shadow-none auth-input"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative group">
                  <div
                    className="relative rounded-2xl overflow-hidden transition-all duration-300"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors duration-300" />
                    </div>
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full !bg-transparent text-white pl-11 pr-12 py-4 text-sm outline-none placeholder:text-slate-600 font-medium !border-0 !shadow-none auth-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Link href="/auth/forgot-password" className="text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors">
                  Forgot password?
                </Link>
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 rounded-2xl text-white font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #3b82f6, #0ea5e9)",
                  boxShadow: "0 8px 32px rgba(124,58,237,0.3), inset 0 1px 0 rgba(255,255,255,0.15)",
                }}
              >
                <motion.div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(135deg, #9333ea, #2563eb, #0284c7)" }}
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                />
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin relative z-10" />
                ) : (
                  <span className="relative z-10 flex items-center gap-2">
                    Sign In <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </motion.button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/auth/signup"
                className="text-violet-400 hover:text-violet-300 font-semibold transition-colors"
              >
                Create one free
              </Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* ── RIGHT: VISUAL PANEL ── */}
      <div
        className="hidden lg:flex w-[50%] relative overflow-y-auto flex-col justify-between p-10 xl:p-14"
        style={{ borderLeft: "1px solid rgba(255,255,255,0.06)" }}
      >
        {/* Panel BG glow */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `
            radial-gradient(ellipse at 60% 40%, rgba(124,58,237,0.12) 0%, transparent 60%),
            radial-gradient(ellipse at 30% 80%, rgba(14,165,233,0.06) 0%, transparent 50%)
          `,
        }} />

        {/* Top section */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="relative z-10"
        >
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-xs font-bold text-violet-300"
            style={{
              background: "rgba(124,58,237,0.12)",
              border: "1px solid rgba(124,58,237,0.2)",
            }}
          >
            <Star className="w-3.5 h-3.5" fill="currentColor" /> Trusted by 50,000+ learners
          </div>

          <h2 className="text-4xl xl:text-5xl font-black text-white leading-[1.1] mb-5">
            Every lesson,{" "}
            <span className="text-violet-400">
              tailored for you.
            </span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed max-w-[380px]">
            AI-powered education that adapts to your pace, fills your gaps, and
            celebrates every win along the way.
          </p>
        </motion.div>

        {/* Testimonial Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="relative z-10 my-8"
        >
          <div
            className="rounded-3xl p-6 xl:p-8 relative overflow-hidden"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
              backdropFilter: "blur(10px)",
            }}
          >
            <Quote className="w-8 h-8 text-violet-500/30 mb-4" fill="currentColor" />
            <AnimatePresence mode="wait">
              <motion.div
                key={testimonialIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
              >
                <p className="text-slate-300 text-base leading-relaxed mb-6 italic">
                  &quot;{testimonials[testimonialIdx].quote}&quot;
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{testimonials[testimonialIdx].avatar}</span>
                  <div>
                    <p className="text-white font-bold text-sm">{testimonials[testimonialIdx].name}</p>
                    <p className="text-slate-500 text-xs">{testimonials[testimonialIdx].school}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Nav dots + arrows */}
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/5">
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setTestimonialIdx(i)}
                    className="w-2 h-2 rounded-full transition-all duration-300"
                    style={{
                      background: i === testimonialIdx
                        ? "linear-gradient(135deg, #7c3aed, #0ea5e9)"
                        : "rgba(255,255,255,0.15)",
                      width: i === testimonialIdx ? "20px" : "8px",
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={prevTestimonial}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/5 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextTestimonial}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/5 transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="relative z-10 grid grid-cols-3 gap-3"
        >
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="text-center p-4 rounded-2xl"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <p className="text-2xl font-black text-white mb-1">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Decorative rotating star */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-12 right-12 opacity-10"
        >
          <Star className="w-10 h-10 text-violet-400" fill="currentColor" />
        </motion.div>
      </div>
    </div>
  );
}
