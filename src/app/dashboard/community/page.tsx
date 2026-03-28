"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import {
  Trophy, ShieldCheck, Users, Search,
  MessageCircle, Send, AlertTriangle, Loader2,
  Crown, Medal, Zap, TrendingUp, X,
  Sparkles, ArrowUp, Hash, GraduationCap, MapPin,
} from "lucide-react";

interface LeaderboardUser {
  id: string;
  name: string;
  xp: number;
  level: string;
  gradeLevel: string;
  streak?: number;
  country?: string | null;
  state?: string | null;
  city?: string | null;
}

interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isFlagged: boolean;
  createdAt: string;
}

const levelColors: Record<string, string> = {
  Novice: "text-slate-400",
  Beginner: "text-emerald-400",
  Intermediate: "text-sky-400",
  Advanced: "text-purple-400",
  Expert: "text-amber-400",
};

const podiumGradients = [
  "from-amber-400 to-yellow-500",   // 1st - gold
  "from-slate-300 to-slate-400",     // 2nd - silver
  "from-amber-600 to-amber-700",     // 3rd - bronze
];

const podiumShadows = [
  "shadow-lg shadow-amber-400/20",
  "shadow-lg shadow-slate-400/20",
  "shadow-lg shadow-amber-600/20",
];

export default function CommunityDashboard() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [myName, setMyName] = useState("");
  const [chatUser, setChatUser] = useState<LeaderboardUser | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "friends">("all");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/me").then((r) => r.json()),
      fetch("/api/community/leaderboard").then((r) => r.json()),
    ])
      .then(([userData, leaderboard]) => {
        if (userData.id) setMyId(userData.id);
        if (userData.name) setMyName(userData.name);
        if (Array.isArray(leaderboard)) setUsers(leaderboard);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (chatUser && myId) {
      setIsLoadingChat(true);
      fetch(`/api/chat/history?userId=${chatUser.id}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setMessages(data);
        })
        .finally(() => setIsLoadingChat(false));
    }
  }, [chatUser, myId]);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !chatUser || !myId) return;
    const content = chatInput;
    setChatInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, receiverId: chatUser.id }),
      });
      const result = await res.json();

      if (res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: result.messageId,
            senderId: myId,
            receiverId: chatUser.id,
            content: result.deliveredContent,
            isFlagged: result.flagged,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const myRank = useMemo(() => {
    const idx = users.findIndex((u) => u.id === myId);
    return idx >= 0 ? idx + 1 : null;
  }, [users, myId]);

  const myData = useMemo(() => users.find((u) => u.id === myId), [users, myId]);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    return users.filter((u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [users, searchQuery]);

  const topThree = filteredUsers.slice(0, 3);
  const restUsers = filteredUsers.slice(3);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-text-secondary font-medium">Loading community...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto pb-12">
      {/* Hero Header */}
      <div
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/15 via-background to-accent-pink/10 border border-border p-6 lg:p-8 mb-8"
      >
        <div className="absolute top-0 right-0 w-60 h-60 bg-primary/10 blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-text-primary mb-1">
              Leaderboard & Social Hub
            </h1>
            <p className="text-text-secondary text-sm">
              Compete with peers, climb the ranks, and connect through safe messaging.
            </p>
          </div>

          {/* My rank card */}
          {myRank && myData && (
            <div className="flex items-center gap-3 bg-surface border border-border rounded-2xl px-5 py-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="text-lg font-black text-primary">#{myRank}</span>
              </div>
              <div>
                <p className="text-text-primary font-bold text-sm">{myName}</p>
                <p className="text-text-muted text-xs font-medium">{myData.xp} XP &bull; {myData.level}</p>
              </div>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="relative z-10 grid grid-cols-3 gap-3 mt-5">
          {[
            { label: "Members", value: users.length.toLocaleString(), icon: Users },
            { label: "Your Rank", value: myRank ? `#${myRank}` : "N/A", icon: TrendingUp },
            { label: "Your XP", value: myData?.xp?.toLocaleString() || "0", icon: Zap },
          ].map((s, i) => (
            <div key={i} className="bg-surface rounded-xl p-3 text-center border border-border">
              <s.icon className="w-4 h-4 text-primary mx-auto mb-1.5" />
              <p className="text-lg font-black text-text-primary">{s.value}</p>
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left: Leaderboard */}
        <div className="flex-1 space-y-6">
          {/* Podium - Top 3 */}
          {topThree.length >= 3 && !searchQuery && (
            <div
              className="glass-card rounded-3xl border border-border p-8 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-primary to-accent-pink" />
              <h2 className="font-extrabold text-lg text-text-primary mb-8 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" /> Top Performers
              </h2>

              <div className="flex items-end justify-center gap-4 md:gap-8">
                {/* 2nd Place */}
                <div className="flex flex-col items-center">
                  <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br ${podiumGradients[1]} flex items-center justify-center text-white text-2xl font-black ${podiumShadows[1]} mb-3`}>
                    {topThree[1].name.charAt(0)}
                  </div>
                  <Medal className="w-5 h-5 text-slate-400 mb-1" />
                  <p className="font-bold text-text-primary text-sm text-center truncate max-w-[100px]">{topThree[1].name.split(" ")[0]}</p>
                  <p className="text-xs font-black text-primary">{topThree[1].xp} XP</p>
                  <div className="w-20 md:w-24 h-20 bg-gradient-to-t from-slate-500/10 to-slate-400/5 rounded-t-xl mt-3 border border-border border-b-0 flex items-center justify-center">
                    <span className="text-3xl font-black text-text-muted/40">2</span>
                  </div>
                </div>

                {/* 1st Place */}
                <div className="flex flex-col items-center -mt-4">
                  <div>
                    <Crown className="w-8 h-8 text-amber-400 mb-2 mx-auto drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
                  </div>
                  <div className={`w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br ${podiumGradients[0]} flex items-center justify-center text-white text-3xl font-black ${podiumShadows[0]} mb-3 ring-4 ring-amber-400/30`}>
                    {topThree[0].name.charAt(0)}
                  </div>
                  <p className="font-extrabold text-text-primary text-sm text-center truncate max-w-[120px]">{topThree[0].name.split(" ")[0]}</p>
                  <p className="text-xs font-black text-amber-500">{topThree[0].xp} XP</p>
                  <div className="w-24 md:w-28 h-28 bg-gradient-to-t from-amber-500/10 to-amber-400/5 rounded-t-xl mt-3 border border-amber-500/20 border-b-0 flex items-center justify-center">
                    <span className="text-4xl font-black text-amber-400/30">1</span>
                  </div>
                </div>

                {/* 3rd Place */}
                <div className="flex flex-col items-center">
                  <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br ${podiumGradients[2]} flex items-center justify-center text-white text-2xl font-black ${podiumShadows[2]} mb-3`}>
                    {topThree[2].name.charAt(0)}
                  </div>
                  <Medal className="w-5 h-5 text-amber-600 mb-1" />
                  <p className="font-bold text-text-primary text-sm text-center truncate max-w-[100px]">{topThree[2].name.split(" ")[0]}</p>
                  <p className="text-xs font-black text-primary">{topThree[2].xp} XP</p>
                  <div className="w-20 md:w-24 h-16 bg-gradient-to-t from-amber-700/10 to-amber-600/5 rounded-t-xl mt-3 border border-border border-b-0 flex items-center justify-center">
                    <span className="text-3xl font-black text-text-muted/40">3</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Full Leaderboard List */}
          <div className="glass-card rounded-3xl border border-border overflow-hidden">
            {/* Toolbar */}
            <div className="p-6 border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-extrabold text-lg text-text-primary flex items-center gap-2">
                  <Hash className="w-5 h-5 text-primary" /> Rankings
                </h2>
                <div className="flex gap-1 p-1 bg-surface rounded-xl border border-border">
                  {(["all", "friends"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setActiveFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${
                        activeFilter === f
                          ? "bg-primary text-white shadow-sm"
                          : "text-text-muted hover:text-text-primary"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative w-full sm:w-auto">
                <Search className="w-4 h-4 text-text-muted absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full sm:w-56 bg-surface border border-border rounded-xl pl-9 pr-4 py-2 text-sm text-text-primary focus:border-primary outline-none transition-colors placeholder:text-text-muted"
                />
              </div>
            </div>

            {/* List */}
            <div className="divide-y divide-border">
              {(searchQuery ? filteredUsers : restUsers).map((user, index) => {
                const rank = searchQuery
                  ? users.findIndex((u) => u.id === user.id) + 1
                  : index + 4;
                const isMe = user.id === myId;

                return (
                  <div
                    key={user.id}
                    className={`flex items-center justify-between px-6 py-4 transition-colors hover:bg-surface-hover group ${
                      isMe ? "bg-primary/5 border-l-4 border-l-primary" : ""
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank */}
                      <div className="w-8 text-center">
                        <span className={`text-sm font-black ${
                          rank <= 3 ? "text-amber-400" : "text-text-muted"
                        }`}>
                          {rank}
                        </span>
                      </div>

                      {/* Avatar */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        isMe
                          ? "bg-gradient-to-br from-primary to-accent-pink text-white shadow-md shadow-primary/20"
                          : "bg-surface border border-border text-text-secondary"
                      }`}>
                        {user.name.charAt(0)}
                      </div>

                      {/* Info */}
                      <div>
                        <p className="font-bold text-text-primary text-sm flex items-center gap-2">
                          {user.name}
                          {isMe && (
                            <span className="text-[10px] bg-primary px-2 py-0.5 rounded-full text-white uppercase tracking-wider font-black">
                              You
                            </span>
                          )}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-text-muted font-medium flex-wrap">
                          <span className="flex items-center gap-1 capitalize"><GraduationCap className="w-3 h-3" />{user.gradeLevel || "Student"}</span>
                          <span className="text-border">&bull;</span>
                          <span className={levelColors[user.level] || "text-text-muted"}>{user.level || "Novice"}</span>
                          {user.country && (
                            <>
                              <span className="text-border">&bull;</span>
                              <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{[user.city, user.country].filter(Boolean).join(", ")}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* XP */}
                      <div className="text-right hidden sm:block">
                        <p className="text-base font-black text-primary">
                          {user.xp.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-text-muted uppercase font-bold tracking-widest">XP</p>
                      </div>

                      {/* Chat Button */}
                      {!isMe && (
                        <button
                          onClick={() => setChatUser(user)}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all border ${
                            chatUser?.id === user.id
                              ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                              : "bg-surface border-border text-text-muted hover:border-primary/30 hover:text-primary opacity-0 group-hover:opacity-100"
                          }`}
                          title={`Message ${user.name}`}
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredUsers.length === 0 && (
                <div className="text-center py-16">
                  <Users className="w-10 h-10 text-text-muted/40 mx-auto mb-3" />
                  <p className="text-text-muted font-medium">
                    {searchQuery ? "No students match your search." : "No students found."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Chat Panel */}
        <div className="lg:w-[420px] lg:sticky lg:top-4 self-start">
          <div className="glass-card rounded-3xl border border-border overflow-hidden flex flex-col h-[520px]">
            {/* Chat Header */}
            <div className="relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-green via-emerald-400 to-sky-400 z-10" />
              <div className="p-5 border-b border-border flex items-center justify-between bg-surface/50">
                <div>
                  <h2 className="text-base font-extrabold text-text-primary flex items-center gap-2">
                    <ShieldCheck className="text-accent-green w-5 h-5" /> Safe Chat
                  </h2>
                  <p className="text-[10px] uppercase tracking-wider text-text-muted mt-0.5 font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> AI-Moderated &bull; Toxicity Filtered
                  </p>
                </div>
                {chatUser && (
                  <button
                    onClick={() => { setChatUser(null); setMessages([]); }}
                    className="w-8 h-8 rounded-lg bg-surface border border-border flex items-center justify-center text-text-muted hover:text-text-primary hover:border-primary/30 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {!chatUser ? (
              /* Empty State */
              <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <MessageCircle className="w-7 h-7 text-primary/50" />
                </div>
                <h3 className="text-text-primary font-bold text-sm mb-1">Select a Student</h3>
                <p className="text-text-muted text-xs max-w-[200px]">
                  Click the chat icon on the leaderboard to message.
                </p>
              </div>
            ) : (
              <>
                {/* Active Chat User Info */}
                <div className="px-5 py-3 bg-primary/5 border-b border-border flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent-pink flex items-center justify-center text-white font-bold shadow-sm">
                    {chatUser.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-text-primary text-sm">{chatUser.name}</p>
                    <p className="text-xs text-text-muted capitalize">{chatUser.gradeLevel || "Student"} &bull; {chatUser.level}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
                    <span className="text-[10px] font-bold text-accent-green uppercase">Online</span>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-5 space-y-3">
                  {isLoadingChat ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        <span className="text-xs text-text-muted font-medium">Loading messages...</span>
                      </div>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-center px-4">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-surface border border-border flex items-center justify-center mx-auto mb-3">
                          <Send className="w-5 h-5 text-text-muted/50" />
                        </div>
                        <p className="text-text-muted text-sm font-medium">
                          Say hello to {chatUser.name.split(" ")[0]}!
                        </p>
                        <p className="text-text-muted/60 text-xs mt-1">This is the beginning of your conversation.</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      {messages.map((msg, i) => {
                        const isMe = msg.senderId === myId;
                        return (
                          <div
                            key={msg.id || i}
                            className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm font-medium relative ${
                                msg.isFlagged
                                  ? "bg-accent-red/10 text-accent-red border border-accent-red/20 italic"
                                  : isMe
                                  ? "bg-primary text-white rounded-br-md shadow-md shadow-primary/20"
                                  : "bg-surface border border-border text-text-primary rounded-bl-md"
                              }`}
                            >
                              {msg.isFlagged && (
                                <AlertTriangle className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />
                              )}
                              {msg.content}
                            </div>
                            <span className="text-[9px] text-text-muted uppercase font-bold mt-1.5 px-1">
                              {msg.isFlagged
                                ? "BLOCKED BY SAFETY AI"
                                : new Date(msg.createdAt).toLocaleTimeString([], { timeStyle: "short" })}
                            </span>
                          </div>
                        );
                      })}
                    </>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-border bg-surface/50">
                  <form onSubmit={handleSendMessage} className="relative flex items-center">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="w-full bg-background border border-border rounded-xl pl-4 pr-14 py-3 text-sm text-text-primary focus:border-primary outline-none transition-colors placeholder:text-text-muted"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || isSending}
                      className="absolute right-1.5 top-1.5 bottom-1.5 w-10 bg-primary hover:bg-primary-hover rounded-lg flex items-center justify-center shadow-sm transition-all disabled:opacity-40 hover:scale-105 disabled:hover:scale-100"
                    >
                      {isSending ? (
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                      ) : (
                        <ArrowUp className="w-4 h-4 text-white" />
                      )}
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
