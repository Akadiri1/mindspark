"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Notification {
  id: string;
  title: string;
  body: string;
  type: "reminder" | "suggestion" | "achievement";
  time: string;
  read: boolean;
}

export default function DashboardHeader() {
  const pathname = usePathname();
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    fetch("/api/user/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.profilePicture) setProfilePicture(data.profilePicture);
        if (data.name) setUserName(data.name);
      })
      .catch(() => {});
  }, []);

  // Smart notifications — combines timetable reminders and learning suggestions
  useEffect(() => {
    fetch("/api/user/smart-notifications")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setNotifications(data);
      })
      .catch(() => {
        // Fallback to default suggestions if endpoint doesn't exist yet
        setNotifications([]);
      });

    const interval = setInterval(() => {
      fetch("/api/user/smart-notifications")
        .then((r) => r.json())
        .then((data) => { if (Array.isArray(data)) setNotifications(data); })
        .catch(() => {});
    }, 60_000);

    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/40 px-4 lg:px-6 h-14 flex items-center justify-end gap-3">
      {/* Notification Bell */}
      <div className="relative">
        <button
          onClick={() => setShowPanel(!showPanel)}
          className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
            showPanel ? "bg-primary/10 text-primary" : "hover:bg-surface-hover text-text-secondary hover:text-text-primary"
          }`}
        >
          <Bell className="w-4.5 h-4.5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-primary text-white text-[9px] font-black rounded-full flex items-center justify-center px-1 border-2 border-background">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {/* Notification panel */}
        <AnimatePresence>
          {showPanel && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              className="absolute top-full right-0 mt-2 w-80 bg-card-bg border border-border rounded-xl shadow-xl overflow-hidden z-50"
            >
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <h3 className="text-xs font-semibold text-text-primary uppercase tracking-wider">Notifications</h3>
                <button onClick={() => setShowPanel(false)} className="text-text-muted hover:text-text-primary">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {notifications.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-xs text-text-muted">No notifications right now.</p>
                </div>
              ) : (
                <div className="max-h-72 overflow-y-auto custom-scrollbar">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-3 border-b border-border/50 last:border-0 flex items-start gap-3 ${!n.read ? "bg-primary/3" : ""}`}
                    >
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                        n.type === "reminder" ? "bg-accent-orange" :
                        n.type === "achievement" ? "bg-accent-green" : "bg-primary"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-text-primary">{n.title}</p>
                        <p className="text-[11px] text-text-muted leading-relaxed mt-0.5">{n.body}</p>
                        {n.time && <p className="text-[10px] text-text-muted/60 mt-1">{n.time}</p>}
                      </div>
                      <button onClick={() => dismissNotification(n.id)} className="text-text-muted hover:text-text-primary flex-shrink-0">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Profile picture */}
      <Link href="/dashboard/settings" className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 hover:ring-2 hover:ring-primary/20 transition-all">
        {profilePicture ? (
          <img src={profilePicture} alt={userName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
            {userName.charAt(0).toUpperCase() || "?"}
          </div>
        )}
      </Link>
    </header>
  );
}
