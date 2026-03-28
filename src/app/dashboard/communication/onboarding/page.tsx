"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, ArrowRight, CheckCircle2, Sparkles, Loader2, Target } from "lucide-react";
import { useRouter } from "next/navigation";

const questions = [
  {
    id: "q1",
    title: "Public Speaking",
    question: "How confident do you feel when speaking in front of a group?",
    options: [
      { label: "Very Anxious", value: 1 },
      { label: "Somewhat Nervous", value: 2 },
      { label: "Comfortable", value: 3 },
      { label: "Highly Confident", value: 4 }
    ]
  },
  {
    id: "q2",
    title: "Conflict Resolution",
    question: "When a disagreement arises at work or school, you typically:",
    options: [
      { label: "Avoid the conflict entirely", value: 1 },
      { label: "Yield to keep the peace", value: 2 },
      { label: "Look for a compromise", value: 3 },
      { label: "Address it directly and collaboratively", value: 4 }
    ]
  },
  {
    id: "q3",
    title: "Active Listening",
    question: "During a long meeting, how well do you retain what others say?",
    options: [
      { label: "I get distracted easily", value: 1 },
      { label: "I catch the main points", value: 2 },
      { label: "I take notes and stay focused", value: 3 },
      { label: "I actively engage and summarize", value: 4 }
    ]
  },
  {
    id: "q4",
    title: "Written Communication",
    question: "How would you describe your professional email writing?",
    options: [
      { label: "I struggle to sound professional", value: 1 },
      { label: "I write okay, but lack polish", value: 2 },
      { label: "Clear and concise", value: 3 },
      { label: "Persuasive and highly impactful", value: 4 }
    ]
  },
  {
    id: "q5",
    title: "Non-Verbal Awareness",
    question: "How conscious are you of your body language and eye contact?",
    options: [
      { label: "Rarely think about it", value: 1 },
      { label: "Sometimes aware", value: 2 },
      { label: "Usually very conscious", value: 3 },
      { label: "I actively control my non-verbals", value: 4 }
    ]
  }
];

export default function OnboardingQuiz() {
  const router = useRouter();
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ level: string, score: number } | null>(null);

  const handleSelect = (qId: string, value: number) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
    setTimeout(() => {
      if (step < questions.length - 1) {
        setStep(step + 1);
      } else {
        finishQuiz({ ...answers, [qId]: value });
      }
    }, 400);
  };

  const finishQuiz = async (finalAnswers: Record<string, number>) => {
    setIsSubmitting(true);
    setStep(questions.length); // Loading state

    // Calculate level
    const totalScore = Object.values(finalAnswers).reduce((a, b) => a + b, 0);
    const maxScore = questions.length * 4;
    const percentage = totalScore / maxScore;

    let levelLabel = "Novice";
    if (percentage > 0.4) levelLabel = "Communicator";
    if (percentage > 0.7) levelLabel = "Connector";
    if (percentage > 0.9) levelLabel = "Master";

    const profileData = {
      rawResponses: finalAnswers,
      calculatedScore: totalScore,
      maxPossible: maxScore,
      strengths: ["Willingness to learn"], // Mock AI parsing
      weaknesses: ["Refining specific techniques"]
    };

    try {
      await fetch("/api/assessment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: levelLabel, profileData }),
      });
      
      setResult({ level: levelLabel, score: totalScore });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 w-full max-w-3xl mx-auto">

      {/* Intro Step */}
      <AnimatePresence mode="wait">
        {step === -1 && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center space-y-8"
          >
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary to-sky-500 rounded-3xl flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.3)]">
              <BrainCircuit className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
                Evaluate Your Skills
              </h1>
              <p className="text-slate-400 text-lg md:text-xl max-w-xl mx-auto leading-relaxed">
                Before you begin your communication journey, let our AI analyze your baseline. This 5-question assessment personalizes your curriculum.
              </p>
            </div>
            <button
              onClick={() => setStep(0)}
              className="px-8 py-4 bg-primary hover:bg-primary-hover text-white rounded-full font-bold text-lg inline-flex items-center gap-2 transition-all shadow-lg hover:shadow-primary/50"
            >
              Start Assessment <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {/* Question Steps */}
        {step >= 0 && step < questions.length && (
          <motion.div
            key={`q-${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
          >
            <div className="mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-primary uppercase tracking-wider">
                  Question {step + 1} of {questions.length}
                </span>
                <span className="text-sm font-bold text-slate-500">
                  {questions[step].title}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: `${(step / questions.length) * 100}%` }}
                  animate={{ width: `${((step + 1) / questions.length) * 100}%` }}
                  className="h-full bg-primary"
                />
              </div>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 leading-snug">
              {questions[step].question}
            </h2>

            <div className="space-y-3">
              {questions[step].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelect(questions[step].id, opt.value)}
                  className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center gap-4 group ${
                    answers[questions[step].id] === opt.value
                    ? "border-primary bg-primary/10"
                    : "border-white/5 bg-zinc-900/50 hover:bg-zinc-800/80 hover:border-white/10"
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    answers[questions[step].id] === opt.value ? "border-primary" : "border-slate-600 group-hover:border-slate-400"
                  }`}>
                    {answers[questions[step].id] === opt.value && <div className="w-3 h-3 bg-primary rounded-full" />}
                  </div>
                  <span className={`text-lg font-medium ${
                    answers[questions[step].id] === opt.value ? "text-white" : "text-slate-300"
                  }`}>
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Loading / Result Step */}
        {step === questions.length && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full text-center space-y-8"
          >
            {isSubmitting ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-6">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <h3 className="text-2xl font-bold text-white animate-pulse">Analyzing Communication Profile...</h3>
              </div>
            ) : result ? (
              <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
                
                <div className="w-20 h-20 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                </div>
                
                <h2 className="text-3xl font-black text-white mb-2">Profile Generated!</h2>
                <p className="text-slate-400 text-lg mb-8">
                  You earned <strong className="text-accent-pink">+50 XP</strong> for completing onboarding.
                </p>

                <div className="bg-black/40 border border-white/5 p-6 rounded-2xl inline-block text-left mb-8 min-w-[250px]">
                  <p className="text-sm text-slate-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-2">
                    <Target className="w-4 h-4" /> Current Level
                  </p>
                  <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-sky-400">
                    {result.level}
                  </p>
                </div>

                <div>
                  <button
                    onClick={() => router.push("/dashboard/communication")}
                    className="px-8 py-4 bg-primary hover:bg-primary-hover text-white rounded-full font-bold text-lg inline-flex items-center gap-2 transition-all"
                  >
                    Enter CommSkills Dashboard <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
