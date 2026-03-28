"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BrainCircuit, FileText, Users, Star, ArrowRight, Play,
  Sparkles, BarChart3, Search, ThumbsUp, PenTool, Mic,
} from "lucide-react";
import MindSparkLogo from "@/components/MindSparkLogo";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function LandingPage() {
  const features = [
    {
      icon: BrainCircuit,
      title: "AI Tutor",
      description: "Chat with an AI tutor that explains concepts at your level. Real-time answers, tailored to your learning style.",
      span: "col-span-1 md:col-span-2",
    },
    {
      icon: Mic,
      title: "Voice Learning",
      description: "Speak naturally. Our AI listens and responds in real conversation.",
      span: "col-span-1",
    },
    {
      icon: PenTool,
      title: "Writing Analytics",
      description: "Track student effort, originality, and writing process. Detect paste events and measure real engagement.",
      span: "col-span-1",
    },
    {
      icon: FileText,
      title: "Document Analysis",
      description: "Upload homework or textbook pages, and the AI breaks it down into simple concepts.",
      span: "col-span-1 md:col-span-2",
    },
    {
      icon: BarChart3,
      title: "Progress Analytics",
      description: "Track progress, monitor strengths, and receive automated insights instantly.",
      span: "col-span-1",
    },
    {
      icon: Users,
      title: "Community",
      description: "Connect with other learners, share progress, and stay motivated together.",
      span: "col-span-1",
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] bg-sky-500/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[20%] w-[50%] h-[30%] bg-pink-500/8 blur-[120px] rounded-full pointer-events-none" />

      {/* Navigation */}
      <nav className="fixed top-4 left-4 right-4 z-50">
        <div className="max-w-7xl mx-auto glass rounded-2xl px-6 h-14 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <MindSparkLogo size={36} rounded="xl" glow />
            <span className="text-lg font-bold text-text-primary tracking-tight">MindSpark</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-text-muted">
            <a href="#features" className="hover:text-text-primary transition-colors">Features</a>
            <a href="#testimonials" className="hover:text-text-primary transition-colors">Testimonials</a>
            <a href="#how-it-works" className="hover:text-text-primary transition-colors">How It Works</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="hidden sm:block px-4 py-2 text-sm text-text-muted hover:text-text-primary transition-colors font-medium">
              Log In
            </Link>
            <Link href="/auth/signup" className="px-5 py-2.5 bg-text-primary text-background rounded-xl text-sm font-semibold hover:opacity-90 transition-all">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="relative z-20"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/8 border border-primary/15 rounded-full text-xs font-semibold text-primary mb-6">
                <Sparkles className="w-3.5 h-3.5" /> AI-Powered Learning Platform
              </div>
              <h1 className="text-5xl lg:text-6xl font-extrabold text-text-primary leading-[1.08] mb-6 tracking-tight">
                Learning,<br />
                <span className="text-gradient">Redefined.</span>
              </h1>
              <p className="text-lg text-text-secondary mb-8 leading-relaxed max-w-lg">
                Learn anything, anytime. Our AI adapts to your level, teaches at your pace, and suggests what to explore next.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mb-10">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-text-primary text-background rounded-xl font-bold text-sm hover:opacity-90 transition-all"
                >
                  Start Learning Free <ArrowRight className="w-4 h-4" />
                </Link>
                <button className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-card-bg border border-border text-text-primary rounded-xl font-semibold text-sm hover:bg-surface-hover transition-all">
                  <Play className="w-4 h-4 text-primary" /> Watch Demo
                </button>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex -space-x-2.5">
                  {["bg-purple-500", "bg-pink-500", "bg-sky-500", "bg-emerald-500"].map((bg, i) => (
                    <div key={i} className={`w-9 h-9 rounded-full border-2 border-background ${bg} flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                      {["A", "S", "M", "K"][i]}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-0.5 mb-0.5">
                    {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-3.5 h-3.5 text-accent-orange fill-accent-orange" />)}
                  </div>
                  <p className="text-[11px] text-text-muted font-medium">Trusted by 10,000+ students</p>
                </div>
              </div>
            </motion.div>

            {/* Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative hidden lg:block h-[480px]"
            >
              {/* AI Tutor Card */}
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-8 right-8 w-[360px] bg-card-bg border border-border rounded-2xl p-5 z-20 shadow-lg"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <BrainCircuit className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-text-primary text-sm">Apollo AI</h3>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-green" />
                      <span className="text-[10px] text-text-muted">Online</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <div className="bg-primary/8 border border-primary/15 rounded-xl rounded-br-sm px-3.5 py-2.5 max-w-[80%]">
                      <p className="text-xs text-text-primary font-medium">How do black holes work?</p>
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="bg-card-bg border border-border rounded-xl rounded-bl-sm px-3.5 py-2.5 max-w-[85%]">
                      <p className="text-xs text-text-secondary leading-relaxed">Imagine space is a giant trampoline. A black hole is like a bowling ball so heavy it sinks infinitely deep, creating a slope nothing can escape from...</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Writing Analytics Card */}
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-8 left-0 bg-card-bg border border-border rounded-2xl p-4 z-30 shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent-green/10 flex items-center justify-center">
                    <PenTool className="w-5 h-5 text-accent-green" />
                  </div>
                  <div>
                    <p className="text-[10px] text-text-muted font-medium mb-1">Effort Score</p>
                    <div className="w-20 h-1.5 bg-border rounded-full overflow-hidden">
                      <div className="h-full w-[85%] bg-accent-green rounded-full" />
                    </div>
                  </div>
                  <span className="text-sm font-bold text-accent-green ml-1">85%</span>
                </div>
              </motion.div>

              {/* Badge */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                className="absolute top-0 left-8 bg-card-bg border border-border rounded-2xl p-3.5 z-10 shadow-lg"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-accent-orange/10 flex items-center justify-center">
                    <Star className="w-4 h-4 text-accent-orange" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-text-primary">A+ Physics</p>
                    <p className="text-[10px] text-text-muted">+50 XP</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-bold text-primary tracking-widest uppercase mb-3">Complete Ecosystem</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-text-primary">
              Built to make learning <span className="text-gradient">effortless.</span>
            </h2>
          </div>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {features.map((f, i) => (
              <motion.div
                key={i}
                variants={itemVariants}
                className={`${f.span} bg-card-bg border border-border rounded-2xl p-7 group hover:border-primary/20 hover:shadow-md transition-all`}
              >
                <div className="w-11 h-11 rounded-xl bg-primary/8 flex items-center justify-center mb-5 group-hover:bg-primary/12 transition-colors">
                  <f.icon className="w-5.5 h-5.5 text-primary" />
                </div>
                <h3 className="text-base font-bold text-text-primary mb-2">{f.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Deep Dive */}
      <section className="py-24 px-6 relative z-10 border-y border-border bg-surface/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-bold text-accent-pink tracking-widest uppercase mb-3">Immersive Experience</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-text-primary">
              Not just an app. A <span className="text-gradient">digital school.</span>
            </h2>
          </div>
          <div className="space-y-20">
            {/* AI Tutor */}
            <div className="flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1 w-full">
                <div className="bg-card-bg border border-border rounded-2xl p-6 shadow-sm">
                  <div className="bg-background rounded-xl p-5 border border-border">
                    <span className="text-lg font-bold text-text-primary block mb-3">Physics: Gravity</span>
                    <span className="text-sm text-text-secondary italic leading-relaxed block">&quot;Imagine space is like a massive trampoline...&quot;</span>
                    <span className="inline-block mt-3 w-3 h-5 bg-primary/60 animate-pulse rounded-sm" />
                  </div>
                </div>
              </div>
              <div className="lg:w-[40%]">
                <div className="w-11 h-11 rounded-xl bg-accent-green/10 flex items-center justify-center mb-4">
                  <BrainCircuit className="w-5.5 h-5.5 text-accent-green" />
                </div>
                <h3 className="text-2xl font-extrabold text-text-primary mb-3">Interactive AI Boards</h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-5">Step into a virtual classroom with dynamic boards, resizable panels, and AI-generated explanations powered by OpenAI.</p>
                <Link href="/dashboard/ai-tutor" className="text-accent-green font-bold text-sm flex items-center gap-1.5 hover:gap-2.5 transition-all">
                  Try the AI Tutor <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Writing Analytics */}
            <div className="flex flex-col lg:flex-row-reverse items-center gap-12">
              <div className="flex-1 w-full">
                <div className="bg-card-bg border border-border rounded-2xl p-6 shadow-sm">
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-background rounded-lg p-3 border border-border text-center">
                      <p className="text-lg font-bold text-text-primary">342</p>
                      <p className="text-[10px] text-text-muted uppercase">Keystrokes</p>
                    </div>
                    <div className="bg-background rounded-lg p-3 border border-border text-center">
                      <p className="text-lg font-bold text-text-primary">12m</p>
                      <p className="text-[10px] text-text-muted uppercase">Active Time</p>
                    </div>
                    <div className="bg-background rounded-lg p-3 border border-border text-center">
                      <p className="text-lg font-bold text-accent-green">92%</p>
                      <p className="text-[10px] text-text-muted uppercase">Effort</p>
                    </div>
                  </div>
                  <div className="bg-background rounded-lg p-3 border border-border">
                    <div className="flex items-end gap-0.5 h-10">
                      {[20, 35, 45, 55, 60, 70, 78, 85, 90, 95, 100].map((h, i) => (
                        <div key={i} className="flex-1 bg-primary/20 rounded-t" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                    <p className="text-[10px] text-text-muted mt-2 text-center">Word count over time</p>
                  </div>
                </div>
              </div>
              <div className="lg:w-[40%]">
                <div className="w-11 h-11 rounded-xl bg-sky-500/10 flex items-center justify-center mb-4">
                  <PenTool className="w-5.5 h-5.5 text-sky-500" />
                </div>
                <h3 className="text-2xl font-extrabold text-text-primary mb-3">Writing Process Analytics</h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-5">Measure student effort, detect paste events, track revision history, and generate detailed reports. No more guesswork.</p>
                <Link href="/dashboard/writing" className="text-sky-500 font-bold text-sm flex items-center gap-1.5 hover:gap-2.5 transition-all">
                  Try Writing Analytics <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Progress */}
            <div className="flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1 w-full">
                <div className="bg-card-bg border border-border rounded-2xl p-6 shadow-sm">
                  <div className="space-y-3">
                    <div className="bg-background rounded-lg p-4 border border-border">
                      <div className="flex justify-between text-xs text-text-muted mb-2"><span>Mathematics</span><span>75%</span></div>
                      <div className="h-2 bg-border rounded-full overflow-hidden"><div className="h-full w-3/4 bg-primary rounded-full" /></div>
                    </div>
                    <div className="bg-background rounded-lg p-4 border border-border">
                      <div className="flex justify-between text-xs text-text-muted mb-2"><span>Science</span><span>60%</span></div>
                      <div className="h-2 bg-border rounded-full overflow-hidden"><div className="h-full w-3/5 bg-accent-pink rounded-full" /></div>
                    </div>
                    <div className="bg-background rounded-lg p-4 border border-border">
                      <div className="flex justify-between text-xs text-text-muted mb-2"><span>English</span><span>88%</span></div>
                      <div className="h-2 bg-border rounded-full overflow-hidden"><div className="h-full w-[88%] bg-accent-green rounded-full" /></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:w-[40%]">
                <div className="w-11 h-11 rounded-xl bg-amber-500/10 flex items-center justify-center mb-4">
                  <BarChart3 className="w-5.5 h-5.5 text-amber-500" />
                </div>
                <h3 className="text-2xl font-extrabold text-text-primary mb-3">Progress Analytics</h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-5">Track your learning journey with a beautiful analytics dashboard. See strengths, identify gaps, and accelerate your progress.</p>
                <Link href="/dashboard/progress" className="text-amber-500 font-bold text-sm flex items-center gap-1.5 hover:gap-2.5 transition-all">
                  View Progress <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-bold text-accent-orange tracking-widest uppercase mb-3">Loved by Thousands</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-text-primary">
              Join <span className="text-gradient">10,000+</span> learners worldwide.
            </h2>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14"
          >
            {[
              { value: "10K+", label: "Active Students", icon: Users },
              { value: "4.9", label: "Average Rating", icon: Star },
              { value: "50+", label: "Countries", icon: Search },
              { value: "98%", label: "Satisfaction", icon: ThumbsUp },
            ].map((s, i) => (
              <div key={i} className="bg-card-bg border border-border rounded-xl p-5 text-center">
                <div className="w-10 h-10 rounded-lg bg-primary/8 flex items-center justify-center mx-auto mb-2">
                  <s.icon className="w-5 h-5 text-primary" />
                </div>
                <p className="text-2xl font-black text-text-primary">{s.value}</p>
                <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold mt-1">{s.label}</p>
              </div>
            ))}
          </motion.div>

          {/* Testimonial cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-4"
          >
            {[
              { name: "Marcus Chen", role: "Software Developer", avatar: "M", bg: "bg-sky-500", quote: "MindSpark helped me master machine learning concepts I'd been struggling with for months. The AI breaks down complex topics perfectly." },
              { name: "Amara Okafor", role: "Medical Student", avatar: "A", bg: "bg-emerald-500", quote: "I use MindSpark daily for anatomy revision. The AI tutor remembers what I struggled with and circles back to reinforce it." },
              { name: "Emily Rodriguez", role: "Freelance Designer", avatar: "E", bg: "bg-pink-500", quote: "The voice learning feature changed everything. I can have real conversations about design principles with the AI." },
              { name: "James Adeyemi", role: "Business Analyst", avatar: "J", bg: "bg-amber-500", quote: "I learned Python from scratch. MindSpark created a personalized path for me, and within weeks I was building real projects." },
              { name: "Sarah Park", role: "Language Learner", avatar: "S", bg: "bg-purple-500", quote: "Learning Japanese on MindSpark feels natural. The AI adapts its teaching style based on my responses every time." },
              { name: "Dr. Robert Kim", role: "Education Researcher", avatar: "R", bg: "bg-indigo-500", quote: "In 15 years of studying ed-tech, MindSpark is the first platform that truly personalizes learning at scale." },
            ].map((t, i) => (
              <motion.div key={i} variants={itemVariants} className="bg-card-bg border border-border rounded-xl p-6 flex flex-col hover:border-primary/15 transition-all">
                <div className="flex items-center gap-0.5 mb-4">
                  {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-3.5 h-3.5 text-accent-orange fill-accent-orange" />)}
                </div>
                <p className="text-sm text-text-secondary leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3 mt-5 pt-5 border-t border-border">
                  <div className={`w-9 h-9 rounded-lg ${t.bg} flex items-center justify-center text-white text-xs font-bold`}>{t.avatar}</div>
                  <div>
                    <p className="text-sm font-bold text-text-primary">{t.name}</p>
                    <p className="text-[10px] text-text-muted">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-14 bg-text-primary rounded-2xl p-10 text-center"
          >
            <h3 className="text-2xl md:text-3xl font-extrabold text-background mb-3">Ready to learn smarter?</h3>
            <p className="text-background/60 text-sm mb-6 max-w-md mx-auto">Join 10,000+ learners already experiencing the future of AI-powered education.</p>
            <Link href="/auth/signup" className="inline-flex items-center gap-2 px-6 py-3 bg-background text-text-primary rounded-xl font-bold text-sm hover:opacity-90 transition-all">
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-6 relative z-10 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-bold text-secondary tracking-widest uppercase mb-3">How It Works</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-text-primary">
              Three steps to <span className="text-gradient">start learning.</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { step: "01", title: "Tell the AI what you want to learn", desc: "Type any topic. The AI creates a personalized learning path just for you.", icon: Search },
              { step: "02", title: "Learn interactively with your AI tutor", desc: "The AI teaches on a virtual board, answers questions, and adapts to your level.", icon: BrainCircuit },
              { step: "03", title: "Track progress and go deeper", desc: "After each session, the AI suggests follow-ups. The more you learn, the smarter it gets.", icon: Sparkles },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card-bg border border-border rounded-2xl p-7 relative overflow-hidden group hover:border-primary/15 transition-all"
              >
                <span className="absolute top-5 right-5 text-5xl font-black text-text-primary/5">{s.step}</span>
                <div className="w-11 h-11 rounded-xl bg-primary/8 flex items-center justify-center mb-5">
                  <s.icon className="w-5.5 h-5.5 text-primary" />
                </div>
                <h4 className="text-base font-bold text-text-primary mb-2">{s.title}</h4>
                <p className="text-sm text-text-secondary leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Document upload banner */}
          <div className="mt-8 bg-card-bg border border-border rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6 justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h4 className="text-base font-bold text-text-primary mb-1">Upload Any Document</h4>
                <p className="text-sm text-text-muted max-w-md">Have study material? Upload PDFs, notes, or textbook pages and the AI will teach you from your content.</p>
              </div>
            </div>
            <Link href="/auth/signup" className="whitespace-nowrap px-5 py-2.5 bg-text-primary text-background rounded-xl font-semibold text-sm hover:opacity-90 transition-all">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <MindSparkLogo size={28} rounded="xl" />
            <span className="font-bold text-text-primary tracking-tight">MindSpark</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-text-muted font-medium">
            <a href="#" className="hover:text-text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-text-primary transition-colors">Help</a>
          </div>
          <p className="text-xs text-text-muted">&copy; {new Date().getFullYear()} MindSpark Inc.</p>
        </div>
      </footer>
    </div>
  );
}
