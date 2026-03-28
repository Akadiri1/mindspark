"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit,
  Volume1,
  Volume2,
  Mic,
  Send,
  Eraser,
  Palette,
  RotateCcw,
  Pen,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  ChevronDown,
  AlertCircle,
  Timer,
  X,
  Maximize2,
  Minimize2,
  Settings2,
  Check,
  Flame,
  Loader2,
  Sparkles,
  GraduationCap,
  Microscope,
  Code,
  Music,
  Heart,
  Cpu,
  BookMarked,
  Scale,
  Atom,
  Zap,
  Play,
  Star,
  Smile,
  Paperclip,
  FileUp,
  ArrowRight,
  MessageSquare,
  Image,
} from "lucide-react";

/* ─── Types ─── */
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  boardContent?: BoardLine[];
}

interface BoardLine {
  text: string;
  style?: "title" | "subtitle" | "normal" | "highlight" | "diagram" | "question" | "divider";
}

type BoardTheme = "chalkboard" | "whiteboard";
type ChalkColor = "white" | "yellow" | "pink" | "cyan";
type MarkerColor = "black" | "blue" | "red" | "green";

interface TeacherInfo {
  name: string;
  subject: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  personality: string;
  greeting: string;
}

interface CurriculumSubject {
  name: string;
  icon: string;
  color: string;
  topics: { name: string; completed: boolean; locked: boolean }[];
}

/* ─── TTS Voice Profiles ─── */
type VoiceProvider = "browser" | "elevenlabs" | "openai";

interface VoiceProfile {
  id: string;
  name: string;
  provider: VoiceProvider;
  accent: string;
  description: string;
  premium?: boolean;
}

const VOICES: VoiceProfile[] = [
  { id: "browser-1", name: "Standard Browser", provider: "browser", accent: "Device Default", description: "Standard robotic text-to-speech." },
  { id: "el-sarah", name: "Sarah (Human)", provider: "elevenlabs", accent: "British Female", description: "Warm, engaging, perfect for storytelling.", premium: true },
  { id: "el-michael", name: "Michael (Human)", provider: "elevenlabs", accent: "American Male", description: "Clear, authoritative, great for science.", premium: true },
  { id: "oa-alloy", name: "Alloy (Human)", provider: "openai", accent: "Neutral", description: "Versatile, natural-sounding voice.", premium: true },
];

/* ─── Icon Map ─── */
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Calculator, BookOpen, Microscope, Globe, Palette, Music, Code, Heart, Cpu,
  BookMarked, Scale, Atom, FlaskConical, GraduationCap, BrainCircuit, Sparkles,
};

/* ─── Personality Map ─── */
const personalityMap: Record<string, string> = {
  Mathematics: "Patient & Logical",
  "English Language": "Warm & Encouraging",
  English: "Warm & Encouraging",
  Science: "Curious & Enthusiastic",
  "Basic Science": "Curious & Enthusiastic",
  Physics: "Analytical & Precise",
  Chemistry: "Methodical & Exciting",
  Biology: "Caring & Detailed",
  "Social Studies": "Engaging Storyteller",
  "Computer Science": "Innovative & Hands-on",
  "Creative Arts": "Expressive & Inspiring",
  Art: "Expressive & Inspiring",
  "Numbers & Counting": "Fun & Playful",
  "Letters & Sounds": "Gentle & Patient",
  "Colors & Shapes": "Creative & Exciting",
  "Nature & Science": "Adventurous & Curious",
};

const greetingMap: Record<string, string> = {
  Mathematics: "Good day! I'm your Math Tutor. Let's work through some numbers today!",
  "English Language": "Hello! I'm your English Tutor. Ready to explore words and stories?",
  English: "Hello! I'm your English Tutor. Ready to explore words and stories?",
  Science: "Welcome to Science! I'm your Science Tutor. What shall we discover today?",
  "Basic Science": "Welcome! Let's explore the world of science together!",
  Physics: "Welcome to Physics! Let's uncover the laws of the universe!",
  Chemistry: "Hello! Ready to explore the world of atoms and reactions?",
  Biology: "Welcome! Let's learn about the amazing world of living things!",
  "Social Studies": "Good to see you! History, geography — it's all connected!",
  "Computer Science": "Hey there! Ready to code and create?",
  "Creative Arts": "Welcome to the studio! Let's create something beautiful!",
  "Numbers & Counting": "Hi friend! Let's count and have fun with numbers!",
  "Letters & Sounds": "Hello! Let's learn our letters and sounds together!",
  "Colors & Shapes": "Hi there! Let's play with colors and shapes!",
  "Nature & Science": "Hello explorer! Let's discover nature together!",
};

function buildTutor(subject: CurriculumSubject): TeacherInfo {
  const Icon = iconMap[subject.icon] || BookOpen;
  return {
    name: `AI ${subject.name} Tutor`,
    subject: subject.name,
    icon: Icon,
    color: subject.color,
    personality: personalityMap[subject.name] || "Knowledgeable & Helpful",
    greeting: greetingMap[subject.name] || `Welcome! I'm your ${subject.name} Tutor. What would you like to learn today?`,
  };
}

export default function AITutorPageWrapper() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>}>
      <AITutorPage />
    </Suspense>
  );
}

function AITutorPage() {
  const searchParams = useSearchParams();
  const paramSubject = searchParams.get("subject") || "";
  const paramTopic = searchParams.get("topic") || "";
  const paramDuration = parseInt(searchParams.get("duration") || "0");

  const [selectedSubject, setSelectedSubject] = useState("");
  const [topicInput, setTopicInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [userGrade, setUserGrade] = useState<string>("");
  const [userGradeLevel, setUserGradeLevel] = useState<string>("");
  const [userStreak, setUserStreak] = useState(0);
  const [subjects, setSubjects] = useState<CurriculumSubject[]>([]);
  const [loadingCurriculum, setLoadingCurriculum] = useState(true);

  // States
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTeaching, setIsTeaching] = useState(false);
  const [isBoardExpanded, setIsBoardExpanded] = useState(false);

  const [boardTheme, setBoardTheme] = useState<BoardTheme>("chalkboard");
  const [selectedColor, setSelectedColor] = useState<string>("white");
  const [showColorPicker, setShowColorPicker] = useState(false);

  const [selectedVoice, setSelectedVoice] = useState<string>("browser-1");
  const [showVoicePicker, setShowVoicePicker] = useState(false);
  const [tutorVoiceSpeed, setTutorVoiceSpeed] = useState(1.0);
  const [tutorAutoSpeak, setTutorAutoSpeak] = useState(false);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);

  const [displayedLines, setDisplayedLines] = useState<{ text: string; style?: string; color: string }[]>([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [currentLesson, setCurrentLesson] = useState<BoardLine[] | null>(null);

  const [classStarted, setClassStarted] = useState(false);
  const [classTimeLeft, setClassTimeLeft] = useState(paramDuration * 60);
  const [uploadedContent, setUploadedContent] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const boardEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTutor = subjects.find((s) => s.name === selectedSubject);
  const tutor = activeTutor ? buildTutor(activeTutor) : null;

  // Fetch user data + curriculum
  useEffect(() => {
    Promise.all([
      fetch("/api/user/me").then((r) => r.json()),
      fetch("/api/ai/curriculum").then((r) => r.json()).catch(() => ({ curriculum: null })),
    ])
      .then(([userData, currData]) => {
        if (userData.grade) setUserGrade(userData.grade);
        if (userData.gradeLevel) setUserGradeLevel(userData.gradeLevel);
        if (userData.streak) setUserStreak(userData.streak);

        if (currData.curriculum?.term1) {
          setSubjects(currData.curriculum.term1);
        }
      })
      .catch(console.error)
      .finally(() => setLoadingCurriculum(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isBoardExpanded]);

  useEffect(() => {
    boardEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [displayedLines, currentCharIndex]);

  useEffect(() => {
    if (boardTheme === "chalkboard") setSelectedColor("white");
    if (boardTheme === "whiteboard") setSelectedColor("black");
  }, [boardTheme]);

  // Start a free-topic class (no fixed subject needed)
  const startFreeTopic = useCallback((topic: string) => {
    setSelectedSubject(topic);
    setClassStarted(true);
    const greeting = `Hi! I'm your AI tutor. Let's dive into "${topic}" together. I'll explain concepts, show examples on the board, and answer any questions you have. Let's get started!`;
    setMessages([{ id: "greeting", role: "assistant", content: greeting, timestamp: new Date() }]);
    setTimeout(() => {
      sendMessageDirect(`Teach me about: ${topic}`, topic);
    }, 800);
  }, []);

  // Start Class (from curriculum subject)
  const startClass = useCallback((subjectName: string) => {
    const sub = subjects.find((s) => s.name === subjectName);
    if (!sub) {
      // No matching subject — start as free topic
      startFreeTopic(subjectName);
      return;
    }
    const t = buildTutor(sub);
    setSelectedSubject(subjectName);
    setClassStarted(true);

    let greeting = t.greeting;
    if (paramTopic) {
      greeting += ` Let's start with "${paramTopic}".`;
    }
    setMessages([{ id: "greeting", role: "assistant", content: greeting, timestamp: new Date() }]);

    // If topic was passed, auto-send it
    if (paramTopic) {
      setTimeout(() => {
        sendMessageDirect(paramTopic, subjectName);
      }, 1000);
    }
  }, [subjects, paramTopic, startFreeTopic]);

  useEffect(() => {
    if (classStarted) return;
    if (paramSubject && subjects.length > 0) {
      const match = subjects.find((s) => s.name.toLowerCase() === paramSubject.toLowerCase());
      if (match) startClass(match.name);
    } else if (paramTopic && !paramSubject && !loadingCurriculum) {
      // Free topic from dashboard search — start directly
      startFreeTopic(paramTopic);
    }
  }, [paramSubject, paramTopic, subjects, classStarted, startClass, startFreeTopic, loadingCurriculum]);

  // TTS
  const playRealisticTTS = useCallback(async (text: string, voiceId: string, speed?: number) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const profile = VOICES.find((v) => v.id === voiceId);
    const rate = speed ?? tutorVoiceSpeed;
    if (!profile || profile.provider === "browser") {
      if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = rate;
        utterance.onend = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      }
      return;
    }
    setIsSpeaking(true);
    setTimeout(() => {
      if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = rate;
        if (profile.id.includes("sarah")) { utterance.pitch = 1.2; }
        if (profile.id.includes("michael")) { utterance.pitch = 0.8; }
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } else {
        setIsSpeaking(false);
      }
    }, 500);
  }, [tutorVoiceSpeed]);

  const startTeaching = useCallback((lesson: BoardLine[], chatMessage: string) => {
    setIsTeaching(true);
    setDisplayedLines([]);
    setCurrentLineIndex(0);
    setCurrentCharIndex(0);
    setCurrentLesson(lesson);

    let adaptedChat = chatMessage;
    const aiMsg: Message = { id: Date.now().toString(), role: "assistant", content: chatMessage, timestamp: new Date(), boardContent: lesson };
    setMessages((prev) => [...prev, aiMsg]);

    // Auto-speak if enabled
    if (tutorAutoSpeak) {
      setTimeout(() => playRealisticTTS(chatMessage, selectedVoice), 300);
    }
  }, [tutorAutoSpeak, selectedVoice, playRealisticTTS]);

  // Board Typewriter Animation
  useEffect(() => {
    if (!currentLesson || currentLineIndex < 0 || currentLineIndex >= currentLesson.length) {
      if (currentLesson && currentLineIndex >= currentLesson.length) setIsTeaching(false);
      return;
    }
    const line = currentLesson[currentLineIndex];

    if (line.text.length === 0) {
      setDisplayedLines((prev) => [...prev, { text: "", style: line.style, color: selectedColor }]);
      const timeout = setTimeout(() => { setCurrentLineIndex((p) => p + 1); setCurrentCharIndex(0); }, 120);
      return () => clearTimeout(timeout);
    }

    if (currentCharIndex === 0) {
      setDisplayedLines((prev) => [...prev, { text: "", style: line.style, color: selectedColor }]);
    }

    if (currentCharIndex < line.text.length) {
      const timeout = setTimeout(() => {
        setDisplayedLines((prev) => {
          const updated = [...prev];
          const lastIdx = updated.length - 1;
          if (lastIdx >= 0) updated[lastIdx] = { ...updated[lastIdx], text: line.text.slice(0, currentCharIndex + 1) };
          return updated;
        });
        setCurrentCharIndex((prev) => prev + 1);
      }, 25);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => { setCurrentLineIndex((p) => p + 1); setCurrentCharIndex(0); }, 200);
      return () => clearTimeout(timeout);
    }
  }, [currentLesson, currentLineIndex, currentCharIndex, selectedColor]);

  const callTutorAPI = async (content: string, subject: string) => {
    setIsAiLoading(true);
    try {
      // Build conversation history for context
      const conversationHistory = messages
        .filter(m => m.id !== "greeting")
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          subject,
          topic: paramTopic || undefined,
          conversationHistory,
          uploadedContent: uploadedContent || undefined,
        }),
      });

      const data = await res.json();

      if (data.success) {
        const chatText = data.chat || `Let's explore "${content}" together!`;
        const boardContent = data.board
          ? data.board.map((line: { text: string; style?: string }) => ({
              text: line.text,
              style: line.style || "normal",
            }))
          : [
              { text: content.toUpperCase(), style: "title" as const },
              { text: "━━━━━━━━━━━━━━━━━", style: "divider" as const },
              { text: "Let's explore this topic!", style: "normal" as const },
            ];

        startTeaching(boardContent, chatText);
        playRealisticTTS(chatText, selectedVoice);
      } else {
        // Fallback
        const fallbackChat = `Let me explain "${content}" for you. This is an interesting topic in ${subject}!`;
        setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: fallbackChat, timestamp: new Date() }]);
      }
    } catch (err) {
      console.error("Tutor API error:", err);
      const errorChat = "I'm having trouble connecting right now. Could you try asking again?";
      setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: errorChat, timestamp: new Date() }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const sendMessageDirect = (content: string, subject: string) => {
    callTutorAPI(content, subject);
  };

  const sendMessage = (text?: string) => {
    const content = text || input.trim();
    if (!content || isTeaching || isAiLoading) return;

    setMessages((prev) => [...prev, { id: Date.now().toString(), role: "user", content, timestamp: new Date() }]);
    setInput("");

    callTutorAPI(content, selectedSubject);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadedFileName(file.name);

    try {
      const text = await file.text();
      setUploadedContent(text);

      // Send an automatic message about the upload
      const uploadMsg = `I've uploaded my course material: "${file.name}". Please go through it and teach me the key concepts.`;
      setMessages((prev) => [...prev, { id: Date.now().toString(), role: "user", content: uploadMsg, timestamp: new Date() }]);

      callTutorAPI(uploadMsg, selectedSubject);
    } catch {
      // For non-text files (PDF etc), just note the filename
      setUploadedContent(`[File uploaded: ${file.name}]`);
      const uploadMsg = `I've uploaded a file: "${file.name}". Can you help me study this?`;
      setMessages((prev) => [...prev, { id: Date.now().toString(), role: "user", content: uploadMsg, timestamp: new Date() }]);
      callTutorAPI(uploadMsg, selectedSubject);
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const clearBoard = () => {
    window.speechSynthesis?.cancel();
    setDisplayedLines([]);
    setCurrentLesson(null);
    setCurrentLineIndex(-1);
    setIsTeaching(false);
  };

  const endClass = () => {
    setClassStarted(false);
    setSelectedSubject("");
    setMessages([]);
    clearBoard();
    setIsBoardExpanded(false);
  };

  /* ─── Board Visual Helpers ─── */
  const getBoardBg = () => {
    if (boardTheme === "chalkboard") {
      return `linear-gradient(rgba(35, 60, 40, 0.95), rgba(28, 48, 32, 0.98)), url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.1'/%3E%3C/svg%3E")`;
    }
    return "linear-gradient(145deg, #ffffff 0%, #f1f5f9 50%, #e2e8f0 100%)";
  };

  const getBoardFrame = () => {
    if (boardTheme === "chalkboard") {
      return { background: "linear-gradient(to right, #6b4423, #8b5a2b, #6b4423)", boxShadow: "inset 0 0 10px rgba(0,0,0,0.8), 0 10px 30px rgba(0,0,0,0.5)", border: "1px solid #3d220f" };
    }
    return { background: "linear-gradient(to bottom, #f8fafc, #cbd5e1)", boxShadow: "inset 0 0 5px rgba(255,255,255,1), 0 10px 30px rgba(0,0,0,0.2)", border: "1px solid #94a3b8" };
  };

  const chalkColors: Record<ChalkColor, string> = { white: "#ffffff", yellow: "#fde047", pink: "#f9a8d4", cyan: "#67e8f9" };
  const markerColors: Record<MarkerColor, string> = { black: "#1e293b", blue: "#2563eb", red: "#dc2626", green: "#16a34a" };

  const getLineStyles = (style: string | undefined, colorLabel: string) => {
    let colorHex = boardTheme === "chalkboard" ? chalkColors[colorLabel as ChalkColor] || "#ffffff" : markerColors[colorLabel as MarkerColor] || "#1e293b";
    let opacity = 1;
    let weight = boardTheme === "chalkboard" ? "font-medium" : "font-bold";
    const font = boardTheme === "chalkboard" ? "font-serif tracking-wide" : "font-sans";
    const shadow = boardTheme === "chalkboard" ? `0 0 2px ${colorHex}40` : "none";

    switch (style) {
      case "title": weight = "font-black text-xl underline decoration-2 underline-offset-4"; break;
      case "subtitle": weight = "font-bold text-lg"; break;
      case "highlight": colorHex = boardTheme === "chalkboard" ? "#fde047" : "#ef4444"; break;
      case "divider": opacity = 0.3; break;
      case "diagram": break;
    }
    return { color: colorHex, opacity, className: `${weight} ${font}`, textShadow: shadow };
  };

  /* ─── SUBJECT SELECTOR (Grade-Specific) ─── */
  if (!classStarted) {
    if (loadingCurriculum) {
      return (
        <div className="h-screen flex flex-col items-center justify-center bg-background gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-text-primary font-semibold">Loading your courses...</p>
        </div>
      );
    }

    // ── Free Topic Entry — Live Classroom Lobby ──
    return (
      <div className="min-h-[calc(100vh-8rem)] lg:min-h-screen flex flex-col bg-background overflow-auto">
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
          <div className="max-w-2xl w-full z-10 relative">
            {/* Live classroom header */}
            <div className="flex items-center justify-center gap-2 mb-8">
              <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
              <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">Live Classroom</span>
            </div>

            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <BrainCircuit className="w-7 h-7 text-primary" />
              </div>
              <h1 className="font-bold text-text-primary text-2xl lg:text-3xl tracking-tight mb-2">What do you want to learn?</h1>
              <p className="text-text-secondary text-sm max-w-md mx-auto">
                Enter any topic and your AI tutor will teach you on a live interactive board — like a real classroom.
              </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); if (topicInput.trim()) startFreeTopic(topicInput.trim()); }} className="relative mb-6">
              <div className="relative bg-card-bg border border-border rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/40 transition-all">
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder='e.g. "Quantum Physics"...'
                  className="w-full bg-transparent text-text-primary pl-4 pr-12 sm:pr-36 py-3.5 sm:py-4 text-sm sm:text-base outline-none placeholder:text-text-muted/40 font-medium border-none"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!topicInput.trim()}
                  className="absolute inset-y-0 right-2 my-2 px-3 sm:px-4 bg-text-primary hover:bg-text-secondary disabled:opacity-20 disabled:cursor-not-allowed rounded-xl flex items-center justify-center text-background font-bold text-sm transition-all"
                >
                  <span className="hidden sm:inline">Enter Class</span> <ArrowRight className="w-4 h-4 sm:ml-2" />
                </button>
              </div>
            </form>

            {/* Quick topic suggestions */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {["Python Basics", "Algebra", "World History", "Human Body", "Creative Writing", "Music Theory"].map((t) => (
                <button key={t} onClick={() => startFreeTopic(t)}
                  className="px-3.5 py-2 rounded-lg bg-card-bg border border-border text-xs font-medium text-text-muted hover:text-text-primary hover:border-primary/20 transition-all">
                  {t}
                </button>
              ))}
            </div>

            {/* Classroom preview hint */}
            <div className="bg-card-bg border border-border rounded-xl p-4 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-text-primary mb-0.5">How it works</p>
                <p className="text-[11px] text-text-muted leading-relaxed">
                  Your AI tutor writes on a realistic chalkboard while explaining concepts step by step.
                  You can ask follow-up questions, switch to a whiteboard, change colors, and listen to voice explanations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── CLASS IN SESSION ─── */
  const TutorIcon = tutor?.icon || BrainCircuit;

  return (
    <div className="h-[calc(100vh-7rem)] lg:h-screen flex flex-col lg:flex-row bg-background overflow-hidden relative">

      {/* ─── BOARD SECTION ─── */}
      <div className={`flex flex-col transition-all duration-500 ease-in-out ${isBoardExpanded ? "w-full h-full" : !showMobileChat ? "hidden lg:flex lg:flex-1" : "flex-1"}`}>

        {/* Board Header & Controls */}
        <div className="h-12 flex-shrink-0 px-3 sm:px-5 flex items-center justify-between bg-card-bg border-b border-border z-20">
          <div className="flex items-center gap-2">
            <button onClick={endClass} className="text-text-muted hover:text-accent-red transition-colors w-7 h-7 flex items-center justify-center rounded-lg hover:bg-accent-red/10">
              <X size={16} />
            </button>
            <div className="w-px h-4 bg-border" />
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg">
              <span className={`w-1.5 h-1.5 rounded-full ${isTeaching ? "bg-accent-green animate-pulse" : "bg-primary"}`} />
              <span className="text-[10px] font-semibold text-text-muted">{isTeaching ? "Teaching..." : "Ready"}</span>
            </div>
            <span className="hidden sm:block text-[10px] text-text-muted font-medium truncate max-w-[200px]">{selectedSubject || "Free Topic"}</span>
          </div>

          <div className="flex items-center gap-1">
            <div className="hidden sm:flex bg-background rounded-md p-0.5 border border-border">
              <button onClick={() => setBoardTheme("chalkboard")} className={`px-2 py-1 rounded text-[10px] font-semibold transition-all ${boardTheme === "chalkboard" ? "bg-card-bg text-text-primary shadow-sm" : "text-text-muted"}`}>Chalk</button>
              <button onClick={() => setBoardTheme("whiteboard")} className={`px-2 py-1 rounded text-[10px] font-semibold transition-all ${boardTheme === "whiteboard" ? "bg-card-bg text-text-primary shadow-sm" : "text-text-muted"}`}>White</button>
            </div>

            <div className="relative">
              <button onClick={() => setShowColorPicker(!showColorPicker)} className="flex items-center gap-1 px-2 py-1.5 text-xs border border-border bg-surface rounded-lg hover:border-primary/50 transition-all">
                <Palette size={14} className="text-primary" />
                <div className="w-3 h-3 rounded-full border border-gray-300" style={{ background: boardTheme === "chalkboard" ? chalkColors[selectedColor as ChalkColor] : markerColors[selectedColor as MarkerColor] }} />
              </button>
              <AnimatePresence>
                {showColorPicker && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }} className="absolute right-0 top-full mt-2 p-2 bg-card-bg border border-border rounded-xl shadow-xl z-50 flex gap-2">
                    {Object.entries(boardTheme === "chalkboard" ? chalkColors : markerColors).map(([name, hex]) => (
                      <button key={name} onClick={() => { setSelectedColor(name); setShowColorPicker(false); }} className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor === name ? "border-primary scale-110" : "border-gray-300"}`} style={{ background: hex }} title={name} />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button onClick={clearBoard} className="w-8 h-8 flex items-center justify-center border border-border bg-surface rounded-lg hover:text-accent-orange transition-all" title="Erase Board">
              <Eraser size={15} />
            </button>
            <button onClick={() => setIsBoardExpanded(!isBoardExpanded)} className="hidden sm:flex w-8 h-8 items-center justify-center border border-border bg-surface rounded-lg hover:text-primary transition-all" title="Toggle Expand">
              {isBoardExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            {/* Mobile: back to chat */}
            <button onClick={() => setShowMobileChat(false)} className="lg:hidden w-8 h-8 flex items-center justify-center border border-border bg-primary text-white rounded-lg" title="Back to Chat">
              <MessageSquare size={15} />
            </button>
          </div>
        </div>

        {/* Board Surface Area — Realistic School Board */}
        <div className="flex-1 p-3 sm:p-6 lg:p-10 flex items-center justify-center overflow-hidden relative"
          style={{ background: boardTheme === "chalkboard" ? "#2a2a2a" : "#e8e4de" }}>
          {/* Wall texture */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 20h40M20 0v40' stroke='%23888' stroke-width='.5'/%3E%3C/svg%3E\")",
          }} />

          <div className="w-full h-full max-w-6xl rounded-sm relative z-10 flex flex-col transition-all duration-700 ease-in-out shadow-2xl" style={getBoardFrame()}>
            {/* Board writing surface */}
            <div className="flex-1 m-2 sm:m-3 lg:m-4 rounded-sm relative overflow-hidden" style={{ background: getBoardBg() }}>
              {/* Subtle texture overlay */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.04]" style={{
                backgroundImage: boardTheme === "chalkboard"
                  ? "url(\"data:image/svg+xml,%3Csvg width='4' height='4' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='.5' fill='%23fff'/%3E%3C/svg%3E\")"
                  : "none",
              }} />

              <div className="absolute inset-0 p-4 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden custom-scrollbar">
                {displayedLines.length === 0 && !isTeaching ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 select-none">
                    <Pen size={48} className={boardTheme === "chalkboard" ? "text-white" : "text-gray-400"} />
                    <p className={`mt-3 text-lg font-bold ${boardTheme === "chalkboard" ? "text-white font-serif" : "text-gray-400"}`}>
                      AI will write here...
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 sm:space-y-2">
                    {displayedLines.map((line, i) => {
                      const computedStyles = getLineStyles(line.style, line.color);
                      return (
                        <div key={i}
                          className={`text-sm sm:text-base lg:text-xl leading-relaxed whitespace-pre-wrap break-words ${computedStyles.className}`}
                          style={{ color: computedStyles.color, opacity: computedStyles.opacity, textShadow: computedStyles.textShadow }}
                        >
                          {line.text}
                          {i === displayedLines.length - 1 && isTeaching && (
                            <span className="inline-block w-[2px] h-[1em] ml-0.5 bg-current animate-pulse align-middle" />
                          )}
                        </div>
                      );
                    })}
                    <div ref={boardEndRef} />
                  </div>
                )}
              </div>
            </div>

            {/* Board tray / ledge */}
            <div className="h-5 sm:h-6 mx-2 mb-1.5 rounded-b-md border-t-2 flex items-center px-4 sm:px-8"
              style={{ background: boardTheme === "chalkboard" ? "#5a381d" : "#9ca3af", borderColor: "rgba(0,0,0,0.15)" }}>
              <div className="flex items-center gap-3 opacity-70">
                <div className="w-6 h-1.5 bg-white rounded-sm transform -rotate-2" />
                <div className="w-4 h-1.5 bg-yellow-200 rounded-sm rotate-6" />
                <div className="w-4 h-1.5 bg-pink-300 rounded-sm -rotate-3" />
                <div className="w-8 h-2 bg-gray-800 rounded-sm ml-6" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── CHAT PANEL ─── */}
      {/* ─── CHAT PANEL — default on mobile, side panel on desktop ─── */}
      <div className={`transition-all duration-500 ease-in-out bg-card-bg border-l border-border flex flex-col z-20
        ${isBoardExpanded ? "w-0 opacity-0 overflow-hidden" : ""}
        ${!showMobileChat ? "flex flex-col flex-1 lg:flex-none lg:w-[35%] xl:w-[30%] opacity-100" : "hidden lg:flex lg:w-[35%] xl:w-[30%] opacity-100"}
      `}>

        {/* Panel Header */}
        <div className="flex-shrink-0 px-4 py-3 flex flex-col gap-2 border-b border-border bg-surface">
          <div className="flex items-center gap-3">
            {/* Mobile: end class button */}
            <button onClick={endClass} className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-accent-red/10 text-text-muted hover:text-accent-red">
              <X size={16} />
            </button>
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tutor?.color || "from-primary to-secondary"} flex items-center justify-center shadow-lg`}>
              <TutorIcon className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-extrabold text-text-primary truncate">{selectedSubject || "AI Tutor"}</p>
              <p className="text-[10px] font-bold text-text-muted">Ready to teach</p>
            </div>
            {/* Mobile: show board */}
            <button onClick={() => setShowMobileChat(true)} className="lg:hidden px-3 py-1.5 bg-primary/10 text-primary text-[11px] font-bold rounded-lg border border-primary/20">
              Board
            </button>
          </div>

          <div className="relative z-50">
            <button onClick={() => setShowVoicePicker(!showVoicePicker)} className="w-full flex items-center justify-between bg-background border border-border rounded-lg px-3 py-1.5 hover:border-primary/50 transition-colors">
              <div className="flex items-center gap-2">
                <Settings2 size={12} className="text-secondary" />
                <span className="text-xs font-semibold text-text-secondary truncate text-left max-w-[150px]">
                  Voice: {VOICES.find((v) => v.id === selectedVoice)?.name}
                </span>
                {VOICES.find((v) => v.id === selectedVoice)?.premium && (
                  <span className="text-[9px] bg-gradient-to-r from-amber-400 to-orange-500 text-white px-1.5 py-0.5 rounded font-bold">PRO</span>
                )}
              </div>
              <ChevronDown size={14} className="text-text-muted" />
            </button>
            <AnimatePresence>
              {showVoicePicker && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute left-0 right-0 top-full mt-1 bg-card-bg border border-border shadow-2xl rounded-xl p-1 z-50 overflow-hidden">
                  <div className="p-2 border-b border-border/50 bg-background/50">
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Select AI Voice Provider</p>
                  </div>
                  <div className="max-h-60 overflow-y-auto no-scrollbar">
                    {VOICES.map((v) => (
                      <button key={v.id} onClick={() => { setSelectedVoice(v.id); setShowVoicePicker(false); }} className={`w-full text-left px-3 py-2.5 hover:bg-surface-hover flex items-start gap-2 border-b border-border/20 last:border-0 transition-colors ${selectedVoice === v.id ? "bg-primary/5" : ""}`}>
                        {selectedVoice === v.id ? <Check size={14} className="text-primary mt-0.5" /> : <div className="w-[14px] opacity-0" />}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className={`text-xs font-bold ${selectedVoice === v.id ? "text-primary" : "text-text-primary"}`}>{v.name}</p>
                            {v.premium && <span className="text-[8px] bg-amber-500 text-white px-1 rounded shadow-sm">API REQUIRED</span>}
                          </div>
                          <p className="text-[10px] text-text-secondary my-0.5">Accent: {v.accent}</p>
                          <p className="text-[9px] text-text-muted">{v.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Voice & Audio Quick Settings */}
          <div className="mt-2">
            <button
              onClick={() => setShowVoiceSettings(!showVoiceSettings)}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-background/50 border border-border/50 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <Volume2 size={12} className="text-primary" />
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Voice & Audio</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-text-muted">{tutorVoiceSpeed.toFixed(1)}x</span>
                {tutorAutoSpeak && <span className="text-[9px] bg-primary/20 text-primary px-1.5 rounded font-bold">AUTO</span>}
                <ChevronDown size={12} className={`text-text-muted transition-transform ${showVoiceSettings ? "rotate-180" : ""}`} />
              </div>
            </button>

            <AnimatePresence>
              {showVoiceSettings && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-2 space-y-3 px-1">
                    {/* Speed Slider */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-semibold text-text-muted">Speaking Speed</span>
                        <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">{tutorVoiceSpeed.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range" min="0.5" max="1.5" step="0.1"
                        value={tutorVoiceSpeed}
                        onChange={(e) => setTutorVoiceSpeed(parseFloat(e.target.value))}
                        className="w-full accent-primary h-1.5 rounded-full"
                      />
                      <div className="flex justify-between text-[9px] text-text-muted mt-1">
                        <span>Slow</span><span>Normal</span><span>Fast</span>
                      </div>
                    </div>
                    {/* Auto-speak toggle */}
                    <div className="flex items-center justify-between py-1">
                      <div>
                        <p className="text-[10px] font-semibold text-text-primary">Auto-Speak Responses</p>
                        <p className="text-[9px] text-text-muted">Read AI answers aloud automatically</p>
                      </div>
                      <button
                        onClick={() => setTutorAutoSpeak(!tutorAutoSpeak)}
                        className={`relative w-9 h-5 rounded-full transition-all ${tutorAutoSpeak ? "bg-primary" : "bg-border"}`}
                      >
                        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${tutorAutoSpeak ? "translate-x-[18px]" : "translate-x-0.5"}`} />
                      </button>
                    </div>
                    {/* Preview */}
                    <button
                      onClick={() => playRealisticTTS("Hello! I am your AI tutor. Let us learn something amazing today!", selectedVoice)}
                      className="w-full py-1.5 rounded-lg border border-primary/30 text-[10px] font-bold text-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Volume2 size={11} /> Preview Voice
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Chat Log */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-background">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={message.id} className="flex flex-col">
                {message.role === "assistant" ? (
                  <div className="flex items-start gap-3 w-full pr-8">
                    <div className={`w-6 h-6 rounded bg-gradient-to-br ${tutor?.color || "from-primary to-secondary"} flex-shrink-0 flex items-center justify-center mt-1 shadow-sm`}>
                      <TutorIcon className="w-3 h-3 text-white" />
                    </div>
                    <div>
                      <div className="bg-surface glass-card rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-border">
                        <p className="text-[13px] text-text-primary font-medium leading-relaxed">{message.content}</p>
                      </div>
                      <div className="flex gap-2 mt-1.5 ml-1">
                        <button onClick={() => playRealisticTTS(message.content, selectedVoice)} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border transition-colors ${isSpeaking ? "bg-primary text-white border-primary animate-pulse" : "bg-background text-text-secondary border-border hover:border-primary/50 hover:text-primary"}`}>
                          {isSpeaking ? <Volume2 size={12} /> : <Volume1 size={12} />} {isSpeaking ? "Speaking" : "Listen"}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end w-full pl-8">
                    <div className="bg-primary/90 backdrop-blur-sm text-white rounded-2xl rounded-br-sm px-4 py-3 shadow-lg border border-primary-light">
                      <p className="text-[13px] font-medium leading-relaxed">{message.content}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
            <div ref={messagesEndRef} className="h-4" />
          </AnimatePresence>
        </div>

        {/* Upload Indicator */}
        {uploadedFileName && (
          <div className="px-4 py-2 bg-primary/5 border-t border-border flex items-center gap-2 text-xs">
            <FileUp size={14} className="text-primary" />
            <span className="text-text-secondary font-medium truncate">{uploadedFileName}</span>
            <button onClick={() => { setUploadedContent(null); setUploadedFileName(null); }} className="ml-auto text-text-muted hover:text-accent-red">
              <X size={14} />
            </button>
          </div>
        )}

        {/* AI Loading Indicator */}
        {isAiLoading && (
          <div className="px-4 py-2 border-t border-border flex items-center gap-2">
            <div className="flex items-center gap-2 text-xs text-primary font-medium">
              <Loader2 size={14} className="animate-spin" />
              <span>AI Tutor is thinking...</span>
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="p-3 bg-surface border-t border-border z-10">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.pdf,.doc,.docx,.md,.csv,.json,.pptx,.png,.jpg,.jpeg,.gif,.webp,.svg"
            onChange={handleFileUpload}
            className="hidden"
          />

          {/* Action buttons row */}
          <div className="flex items-center gap-1.5 mb-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isTeaching || isUploading}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors bg-background border border-border text-text-secondary hover:text-primary hover:border-primary/50 disabled:opacity-40"
              title="Upload files or images"
            >
              {isUploading ? <Loader2 size={13} className="animate-spin" /> : <Paperclip size={13} />}
              <span className="hidden sm:inline">Upload</span>
            </button>
            <button
              onClick={() => { if (fileInputRef.current) { fileInputRef.current.accept = ".png,.jpg,.jpeg,.gif,.webp,.svg"; fileInputRef.current.click(); fileInputRef.current.accept = ".txt,.pdf,.doc,.docx,.md,.csv,.json,.pptx,.png,.jpg,.jpeg,.gif,.webp,.svg"; } }}
              disabled={isTeaching}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors bg-background border border-border text-text-secondary hover:text-primary hover:border-primary/50 disabled:opacity-40"
              title="Upload image"
            >
              <Image size={13} />
              <span className="hidden sm:inline">Image</span>
            </button>
            {isSpeaking && (
              <button onClick={() => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setIsSpeaking(false); }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-accent-red/10 text-accent-red border border-accent-red/20 ml-auto">
                <Volume2 size={13} /> Stop Speaking
              </button>
            )}
          </div>

          <div className="flex gap-2 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder={isTeaching ? "Wait for tutor..." : isAiLoading ? "AI is thinking..." : "Ask a question or tell me what to teach..."}
              disabled={isTeaching || isAiLoading}
              className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-primary/50 resize-none min-h-[44px] max-h-[100px] placeholder:text-text-muted/50"
              rows={1}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isTeaching || isAiLoading}
              className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-all disabled:opacity-30 shadow-sm self-end"
            >
              {isAiLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
