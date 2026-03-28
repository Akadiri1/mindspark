"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, MicOff, Volume2, VolumeX, Send, User, BrainCircuit,
  ChevronLeft, Target, Trophy, ShieldCheck, Sparkles, X, Zap,
} from "lucide-react";
import Link from "next/link";

const scenarios = [
  {
    id: "salary",
    title: "The Raise Request",
    difficulty: "Advanced",
    icon: Target,
    desc: "Negotiate higher compensation.",
    aiGreeting: "I've reviewed your performance report. You wanted to discuss 'adjustments' to your contract. I'm listening—make your case.",
    coachPersona: "Logic-driven Manager",
  },
  {
    id: "conflict",
    title: "Heat of the Moment",
    difficulty: "Expert",
    icon: ShieldCheck,
    desc: "De-escalate a collaborative breakdown.",
    aiGreeting: "I can't believe we're here again! You completely changed the project scope without even CC'ing me. Why should I trust your lead?",
    coachPersona: "Frustrated Colleague",
  },
  {
    id: "networking",
    title: "The Elevator Pitch",
    difficulty: "Beginner",
    icon: Sparkles,
    desc: "Craft a high-impact intro.",
    aiGreeting: "Hi! I'm Jordan, head of venture at Nebula. That was a great talk earlier. What's your project about?",
    coachPersona: "Interested Investor",
  },
];

export default function CommunicationPracticePage() {
  const [activeScenario, setActiveScenario] = useState<typeof scenarios[0] | null>(null);
  const [messages, setMessages] = useState<{ role: "ai" | "user"; content: string; feedback?: string }[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [sessionXP, setSessionXP] = useState(0);
  const [showScenarios, setShowScenarios] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const speak = useCallback((text: string) => {
    if (!voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find((v) => v.name.includes("Google") || v.name.includes("Enhanced")) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.pitch = 1.05;
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  const startScenario = (scenario: typeof scenarios[0]) => {
    setActiveScenario(scenario);
    setMessages([{ role: "ai", content: scenario.aiGreeting }]);
    setSessionXP(0);
    setInputText("");
    setShowScenarios(false);
    setTimeout(() => speak(scenario.aiGreeting), 500);
  };

  const handleSend = async () => {
    if (!inputText.trim() || !activeScenario || isTyping) return;
    const userMsg = inputText.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setInputText("");
    setIsTyping(true);

    setTimeout(() => {
      let aiResponse = "";
      let feedback = "";
      if (userMsg.length < 15) {
        aiResponse = "I'm going to need more detail than that. If you're serious about this, give me the data.";
        feedback = "Too brief. Try using the 'STAR' method to structure your response.";
      } else if (userMsg.toLowerCase().includes("appreciate") || userMsg.toLowerCase().includes("understand")) {
        aiResponse = "I appreciate your professionalism. That being said, the concerns I raised still stand. How do we move forward?";
        feedback = "Good use of empathy. You've lowered the emotional temperature.";
        setSessionXP((p) => p + 25);
      } else {
        aiResponse = "Interesting perspective. I hadn't considered it that way. What else would you propose to ensure this works for everyone?";
        feedback = "Solid response. Try to be more assertive about your specific goals.";
        setSessionXP((p) => p + 15);
      }
      setMessages((prev) => [...prev, { role: "ai", content: aiResponse, feedback }]);
      speak(aiResponse);
      setIsTyping(false);
    }, 1500);
  };

  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e: any) => setInputText((prev) => prev + (prev ? " " : "") + e.results[0][0].transcript);
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  // Scenario selection screen (mobile-first)
  if (showScenarios || !activeScenario) {
    return (
      <div className="p-4 lg:p-8 max-w-3xl mx-auto pb-20">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard/communication" className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-hover text-text-muted">
            <ChevronLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-text-primary tracking-tight">Practice Session</h1>
            <p className="text-xs text-text-muted">Choose a scenario to begin</p>
          </div>
        </div>

        <div className="space-y-3">
          {scenarios.map((scen) => (
            <button
              key={scen.id}
              onClick={() => startScenario(scen)}
              className="w-full text-left p-4 bg-card-bg border border-border rounded-xl hover:border-primary/20 transition-all group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/8 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/12 transition-colors">
                  <scen.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-semibold text-text-primary text-sm">{scen.title}</h3>
                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      scen.difficulty === "Advanced" ? "bg-accent-orange/10 text-accent-orange" :
                      scen.difficulty === "Expert" ? "bg-accent-red/10 text-accent-red" :
                      "bg-accent-green/10 text-accent-green"
                    }`}>
                      {scen.difficulty}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-muted">{scen.desc}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Voice toggle */}
        <div className="mt-6 flex items-center justify-between p-4 bg-card-bg border border-border rounded-xl">
          <div className="flex items-center gap-2">
            {voiceEnabled ? <Volume2 className="w-4 h-4 text-accent-green" /> : <VolumeX className="w-4 h-4 text-text-muted" />}
            <span className="text-xs font-semibold text-text-primary">AI Voice Feedback</span>
          </div>
          <button
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`w-9 h-5 rounded-full relative transition-colors ${voiceEnabled ? "bg-accent-green" : "bg-border"}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${voiceEnabled ? "translate-x-[18px]" : "translate-x-0.5"}`} />
          </button>
        </div>
      </div>
    );
  }

  // Chat interface
  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] lg:h-[calc(100vh-3.5rem)]">
      {/* Header */}
      <div className="flex-shrink-0 h-12 px-3 sm:px-5 flex items-center justify-between bg-card-bg border-b border-border">
        <div className="flex items-center gap-2">
          <button onClick={() => { setShowScenarios(true); setActiveScenario(null); }} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-surface-hover text-text-muted">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <activeScenario.icon className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-text-primary truncate">{activeScenario.coachPersona}</p>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
              <span className="text-[9px] text-text-muted">Active</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {sessionXP > 0 && (
            <span className="text-[10px] font-bold text-primary flex items-center gap-1">
              <Zap className="w-3 h-3" /> {sessionXP} XP
            </span>
          )}
          <button onClick={() => setVoiceEnabled(!voiceEnabled)} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-surface-hover text-text-muted">
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[85%] sm:max-w-[70%]`}>
              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary/90 text-white rounded-br-sm"
                  : "bg-card-bg border border-border text-text-primary rounded-bl-sm"
              }`}>
                {msg.content}
              </div>
              {msg.feedback && (
                <div className="mt-1.5 flex items-start gap-2 px-1">
                  <Trophy className="w-3 h-3 text-accent-orange flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-accent-orange font-medium">{msg.feedback}</p>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-card-bg border border-border rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5">
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 p-3 bg-card-bg border-t border-border">
        <div className="flex items-end gap-2">
          <button
            onClick={toggleListening}
            disabled={isTyping}
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
              isListening
                ? "bg-accent-red text-white animate-pulse"
                : "bg-background border border-border text-text-muted hover:text-text-primary disabled:opacity-30"
            }`}
          >
            {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
          <textarea
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            disabled={isTyping}
            placeholder="Type your response..."
            className="flex-1 bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none resize-none min-h-[40px] max-h-[80px] placeholder:text-text-muted/50 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isTyping}
            className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center flex-shrink-0 hover:bg-primary/90 disabled:opacity-30 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
