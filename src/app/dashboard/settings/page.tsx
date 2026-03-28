"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Volume2, School, Sun, Moon, Monitor, CheckCircle2, Save, Loader2,
  User, Bell, BellOff, Wifi, WifiOff, Sparkles, ChevronRight, Settings,
  Mic, Eye, Type, Palette, Globe, Shield, LogOut, Camera, Mail, GraduationCap,
  BookOpen, Zap, MapPin, Navigation, Lock, Pencil, X, Search, Check,
  AlertTriangle,
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import Link from "next/link";

type SettingsTab = "profile" | "learning" | "voice" | "appearance" | "notifications";

export default function SettingsPage() {
  const { theme: appTheme, setTheme: setAppTheme } = useTheme();

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState("");

  const [teachingMode, setTeachingMode] = useState("american");
  const [voiceGender, setVoiceGender] = useState<"male" | "female">("female");
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [fontSize, setFontSize] = useState("medium");
  const [notifications, setNotifications] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  const [locationContinent, setLocationContinent] = useState("");
  const [locationCountry, setLocationCountry] = useState("");
  const [locationState, setLocationState] = useState("");
  const [locationCity, setLocationCity] = useState("");
  const [locationLocalGovt, setLocationLocalGovt] = useState("");
  const [locationDetecting, setLocationDetecting] = useState(false);
  const [locationSaving, setLocationSaving] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [uploadingPicture, setUploadingPicture] = useState(false);


  useEffect(() => {
    fetch("/api/user/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.name) setUserName(data.name);
        if (data.email) setUserEmail(data.email);
        if (data.role) setUserRole(data.role);
        if (data.profilePicture) setProfilePicture(data.profilePicture);

        if (data.continent) setLocationContinent(data.continent);
        if (data.country) setLocationCountry(data.country);
        if (data.state) setLocationState(data.state);
        if (data.city) setLocationCity(data.city);
        if (data.localGovt) setLocationLocalGovt(data.localGovt);

        if (data.profileData) {
          try {
            const prefs = JSON.parse(data.profileData);
            if (prefs.teachingMode) setTeachingMode(prefs.teachingMode);
            if (prefs.voiceGender) setVoiceGender(prefs.voiceGender);
            if (prefs.voiceSpeed) setVoiceSpeed(prefs.voiceSpeed);
            if (prefs.autoSpeak !== undefined) setAutoSpeak(prefs.autoSpeak);
            if (prefs.fontSize) setFontSize(prefs.fontSize);
            if (prefs.notifications !== undefined) setNotifications(prefs.notifications);
            if (prefs.offlineMode !== undefined) setOfflineMode(prefs.offlineMode);
          } catch {
            // defaults
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const saveSettings = useCallback(async () => {
    setSaving(true);
    setSaveMessage("");
    try {
      const profileData = { teachingMode, voiceGender, voiceSpeed, autoSpeak, fontSize, notifications, offlineMode };
      const res = await fetch("/api/user/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: userName, profileData }),
      });
      setSaveMessage(res.ok ? "Settings saved!" : "Failed to save.");
    } catch {
      setSaveMessage("Failed to save.");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(""), 3000);
    }
  }, [userName, teachingMode, voiceGender, voiceSpeed, autoSpeak, fontSize, notifications, offlineMode]);

  const handleProfilePictureUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    setUploadingPicture(true);
    try {
      // Compress using canvas to max 400×400px @85% JPEG — keeps payload tiny
      const compressed = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = (ev) => {
          const img = document.createElement("img");
          img.onerror = reject;
          img.onload = () => {
            const MAX = 400;
            let { width, height } = img;
            if (width > height) {
              if (width > MAX) { height = Math.round(height * MAX / width); width = MAX; }
            } else {
              if (height > MAX) { width = Math.round(width * MAX / height); height = MAX; }
            }
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.85));
          };
          img.src = ev.target!.result as string;
        };
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/user/profile-picture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: compressed }),
      });
      const data = await res.json();
      if (res.ok) {
        setProfilePicture(compressed);
        setSaveMessage("Profile picture updated!");
      } else {
        setSaveMessage(data.error || "Failed to upload picture.");
      }
    } catch {
      setSaveMessage("Failed to upload picture.");
    } finally {
      setUploadingPicture(false);
      setTimeout(() => setSaveMessage(""), 3000);
      e.target.value = "";
    }
  }, []);

  const previewVoice = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("Hello! I'm your AI tutor. Let's learn something amazing today!");
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((v) =>
        voiceGender === "female"
          ? v.name.includes("Female") || v.name.includes("Samantha") || v.name.includes("Zira")
          : v.name.includes("Male") || v.name.includes("Daniel") || v.name.includes("David")
      );
      if (preferred) utterance.voice = preferred;
      utterance.rate = voiceSpeed;
      utterance.pitch = voiceGender === "female" ? 1.1 : 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    setLocationDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const res = await fetch("/api/user/location", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            }),
          });
          const data = await res.json();
          if (res.ok) {
            if (data.continent) setLocationContinent(data.continent);
            if (data.country) setLocationCountry(data.country);
            if (data.state) setLocationState(data.state);
            if (data.city) setLocationCity(data.city);
            if (data.localGovt) setLocationLocalGovt(data.localGovt);
          }
        } catch {
          // fail silently
        } finally {
          setLocationDetecting(false);
        }
      },
      () => setLocationDetecting(false),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const saveLocation = async () => {
    setLocationSaving(true);
    try {
      await fetch("/api/user/location", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          continent: locationContinent,
          country: locationCountry,
          state: locationState,
          city: locationCity,
          localGovt: locationLocalGovt,
        }),
      });
    } catch {
      // fail silently
    } finally {
      setLocationSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const tabs: { key: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "profile", label: "Profile", icon: User },
    { key: "learning", label: "Learning", icon: BookOpen },
    { key: "voice", label: "Voice & Audio", icon: Mic },
    { key: "appearance", label: "Appearance", icon: Palette },
    { key: "notifications", label: "Notifications", icon: Bell },
  ];

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-all duration-300 ${value ? "bg-primary shadow-md shadow-primary/30" : "bg-border"}`}
    >
      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${value ? "translate-x-[22px]" : "translate-x-0.5"}`} />
    </button>
  );

  return (
    <div className="p-4 lg:p-6 max-w-[1200px] mx-auto space-y-6">

      {/* ─── Header ─── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-violet-950/60 to-slate-900 border border-white/[0.06] p-8">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-violet-500/15 via-transparent to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              {profilePicture ? (
                <img src={profilePicture} alt={userName} className="w-16 h-16 rounded-2xl object-cover shadow-lg" />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-primary/30">
                  {userName.charAt(0).toUpperCase() || "?"}
                </div>
              )}
              <label className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-card-bg border border-border flex items-center justify-center hover:bg-surface-hover transition-colors cursor-pointer">
                {uploadingPicture ? (
                  <Loader2 className="w-3 h-3 text-text-muted animate-spin" />
                ) : (
                  <Camera className="w-3 h-3 text-text-muted" />
                )}
                <input type="file" accept="image/*" onChange={handleProfilePictureUpload} className="hidden" />
              </label>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{userName || "Your Settings"}</h1>
              <p className="text-slate-400 text-sm flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" /> {userEmail}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {saveMessage && (
              <span className={`text-sm font-semibold flex items-center gap-1.5 ${saveMessage.includes("saved") ? "text-accent-green" : "text-accent-red"}`}>
                {saveMessage.includes("saved") && <CheckCircle2 className="w-4 h-4" />}
                {saveMessage}
              </span>
            )}
            <button
              onClick={saveSettings}
              disabled={saving}
              className="px-6 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-primary/25"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>

      {/* ─── Layout: Sidebar Tabs + Content ─── */}
      <div className="grid lg:grid-cols-[260px,1fr] gap-6">

        {/* Sidebar Nav */}
        <div className="space-y-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.key
                  ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-hover border border-transparent"
              }`}
            >
              <tab.icon className={`w-4.5 h-4.5 ${activeTab === tab.key ? "text-primary" : "text-text-muted"}`} />
              {tab.label}
              {activeTab === tab.key && <ChevronRight className="w-4 h-4 ml-auto text-primary" />}
            </button>
          ))}

          {/* Danger Zone */}
          <div className="pt-4 mt-4 border-t border-border">
            <Link
              href="/api/auth/logout"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-accent-red hover:bg-accent-red/5 transition-all border border-transparent"
            >
              <LogOut className="w-4.5 h-4.5" />
              Log Out
            </Link>
          </div>
        </div>

        {/* Content Area */}
        <div className="space-y-6">

          {/* ── Profile Tab ── */}
          {activeTab === "profile" && (
            <>
              <div className="bg-card-bg rounded-2xl border border-border p-6">
                <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" /> Personal Information
                </h2>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Full Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Email</label>
                    <input
                      type="email"
                      value={userEmail}
                      disabled
                      className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-sm text-text-muted cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="bg-card-bg rounded-2xl border border-border p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" /> Location
                  </h2>
                  <button
                    onClick={detectLocation}
                    disabled={locationDetecting}
                    className="px-3 py-1.5 bg-primary/10 text-primary text-xs font-bold rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {locationDetecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Navigation className="w-3 h-3" />}
                    {locationDetecting ? "Detecting..." : "Auto-detect"}
                  </button>
                </div>

                {locationCountry ? (
                  <div className="p-4 bg-accent-green/5 border border-accent-green/20 rounded-xl mb-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-green/10 flex items-center justify-center flex-shrink-0">
                      <Globe className="w-5 h-5 text-accent-green" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        {[locationCity, locationState, locationCountry].filter(Boolean).join(", ")}
                      </p>
                      <p className="text-xs text-text-muted">
                        {[locationLocalGovt && `${locationLocalGovt}`, locationContinent].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-accent-orange/5 border border-accent-orange/20 rounded-xl mb-5">
                    <p className="text-sm text-accent-orange font-medium">No location set. Click "Auto-detect" or fill in manually below.</p>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Continent</label>
                    <select
                      value={locationContinent}
                      onChange={(e) => setLocationContinent(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    >
                      <option value="">Select continent</option>
                      {["Africa", "Asia", "Europe", "North America", "South America", "Oceania", "Antarctica"].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Country</label>
                    <input
                      type="text"
                      value={locationCountry}
                      onChange={(e) => setLocationCountry(e.target.value)}
                      placeholder="e.g. United States"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">State / Region</label>
                    <input
                      type="text"
                      value={locationState}
                      onChange={(e) => setLocationState(e.target.value)}
                      placeholder="e.g. California"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">City / Town</label>
                    <input
                      type="text"
                      value={locationCity}
                      onChange={(e) => setLocationCity(e.target.value)}
                      placeholder="e.g. Los Angeles"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Local Government / District</label>
                    <input
                      type="text"
                      value={locationLocalGovt}
                      onChange={(e) => setLocationLocalGovt(e.target.value)}
                      placeholder="e.g. Downtown District"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm text-text-primary font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <button
                  onClick={saveLocation}
                  disabled={locationSaving || !locationCountry}
                  className="mt-5 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {locationSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {locationSaving ? "Saving..." : "Save Location"}
                </button>
              </div>

              {/* Account Info */}
              <div className="bg-card-bg rounded-2xl border border-border p-6">
                <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" /> Account
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border-light">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-text-primary">Account Type</p>
                        <p className="text-xs text-text-muted">{userRole === "parent" ? "Parent" : "Student"} Account</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20">
                      {userRole === "parent" ? "Parent" : "Student"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border-light">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent-green/10 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-accent-green" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-text-primary">Email Verified</p>
                        <p className="text-xs text-text-muted">{userEmail}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-accent-green bg-accent-green/10 px-3 py-1.5 rounded-lg border border-accent-green/20">Verified</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── Learning Tab ── */}
          {activeTab === "learning" && (
            <>
              <div className="bg-card-bg rounded-2xl border border-border p-6">
                <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-primary" /> Teaching Standard
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { key: "american", label: "American", sub: "Common Core Standards", flag: "US", borderColor: "border-blue-500", bgColor: "bg-blue-500/10", textColor: "text-blue-600", flagBg: "bg-blue-100" },
                    { key: "british", label: "British", sub: "National Curriculum", flag: "UK", borderColor: "border-red-500", bgColor: "bg-red-500/10", textColor: "text-red-600", flagBg: "bg-red-100" },
                  ].map((mode) => (
                    <button
                      key={mode.key}
                      onClick={() => setTeachingMode(mode.key)}
                      className={`relative flex items-center gap-4 p-5 rounded-2xl border-2 transition-all ${
                        teachingMode === mode.key ? `${mode.borderColor} ${mode.bgColor}` : "border-border hover:border-primary/20"
                      }`}
                    >
                      {teachingMode === mode.key && (
                        <div className="absolute top-3 right-3">
                          <CheckCircle2 className={`w-5 h-5 ${mode.textColor}`} />
                        </div>
                      )}
                      <div className={`w-12 h-12 rounded-xl ${mode.flagBg} flex items-center justify-center flex-shrink-0`}>
                        <span className={`text-base font-black ${mode.textColor}`}>{mode.flag}</span>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-text-primary">{mode.label}</p>
                        <p className="text-xs text-text-muted">{mode.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>


              <div className="bg-card-bg rounded-2xl border border-border p-6">
                <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> AI Preferences
                </h2>
                <div className="space-y-4">
                  <SettingRow
                    icon={<Zap className="w-5 h-5 text-amber-400" />}
                    title="Auto-speak responses"
                    desc="AI tutor reads answers out loud automatically"
                    action={<Toggle value={autoSpeak} onChange={setAutoSpeak} />}
                  />
                  <SettingRow
                    icon={<Wifi className="w-5 h-5 text-blue-400" />}
                    title="Offline Mode"
                    desc="Download lessons for offline use"
                    action={<Toggle value={offlineMode} onChange={setOfflineMode} />}
                  />
                  {offlineMode && (
                    <div className="ml-14 p-3 bg-accent-green/5 border border-accent-green/20 rounded-xl">
                      <p className="text-xs text-accent-green font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Offline mode enabled — lessons will be cached
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ── Voice Tab ── */}
          {activeTab === "voice" && (
            <>
              <div className="bg-card-bg rounded-2xl border border-border p-6">
                <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                  <Mic className="w-4 h-4 text-primary" /> Tutor Voice
                </h2>
                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  {[
                    { key: "female" as const, name: "Ms. Emma", desc: "Warm & encouraging", color: "from-pink-500 to-rose-500", bgLight: "bg-pink-50 dark:bg-pink-950/30" },
                    { key: "male" as const, name: "Mr. James", desc: "Clear & patient", color: "from-blue-500 to-indigo-500", bgLight: "bg-blue-50 dark:bg-blue-950/30" },
                  ].map((voice) => (
                    <button
                      key={voice.key}
                      onClick={() => setVoiceGender(voice.key)}
                      className={`relative flex items-center gap-4 p-5 rounded-2xl border-2 transition-all ${
                        voiceGender === voice.key
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/20"
                      }`}
                    >
                      {voiceGender === voice.key && (
                        <div className="absolute top-3 right-3">
                          <CheckCircle2 className="w-5 h-5 text-primary" />
                        </div>
                      )}
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${voice.color} flex items-center justify-center flex-shrink-0 shadow-md`}>
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-text-primary">{voice.name}</p>
                        <p className="text-xs text-text-muted">{voice.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold text-text-primary">Speaking Speed</label>
                    <span className="text-sm font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-lg">{voiceSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.1"
                    value={voiceSpeed}
                    onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                    className="w-full accent-primary h-2 rounded-full"
                  />
                  <div className="flex justify-between text-[11px] text-text-muted mt-2 font-medium">
                    <span>0.5x Slower</span>
                    <span>1.0x Normal</span>
                    <span>1.5x Faster</span>
                  </div>
                </div>

                <button
                  onClick={previewVoice}
                  className="w-full py-3.5 bg-gradient-to-r from-primary to-violet-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center gap-2"
                >
                  <Volume2 className="w-4 h-4" /> Preview Voice
                </button>
              </div>
            </>
          )}

          {/* ── Appearance Tab ── */}
          {activeTab === "appearance" && (
            <>
              <div className="bg-card-bg rounded-2xl border border-border p-6">
                <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-primary" /> Theme
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: "light", label: "Light", icon: Sun, desc: "Bright & clean", preview: "bg-white border-slate-200" },
                    { value: "dark", label: "Dark", icon: Moon, desc: "Easy on the eyes", preview: "bg-zinc-900 border-zinc-700" },
                    { value: "auto", label: "System", icon: Monitor, desc: "Match your OS", preview: "bg-gradient-to-r from-white to-zinc-900 border-slate-300" },
                  ].map((t) => {
                    const isActive = appTheme === t.value || (t.value === "auto" && false);
                    return (
                      <button
                        key={t.value}
                        onClick={() => {
                          if (t.value === "auto") {
                            const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
                            setAppTheme(prefersDark ? "dark" : "light");
                          } else {
                            setAppTheme(t.value as "light" | "dark");
                          }
                        }}
                        className={`relative flex flex-col items-center p-5 rounded-2xl border-2 transition-all ${
                          isActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/20"
                        }`}
                      >
                        {isActive && (
                          <div className="absolute top-3 right-3">
                            <CheckCircle2 className="w-4 h-4 text-primary" />
                          </div>
                        )}
                        <div className={`w-16 h-10 rounded-lg border ${t.preview} mb-3`} />
                        <t.icon className={`w-5 h-5 mb-1.5 ${isActive ? "text-primary" : "text-text-muted"}`} />
                        <p className="text-sm font-bold text-text-primary">{t.label}</p>
                        <p className="text-[10px] text-text-muted">{t.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-card-bg rounded-2xl border border-border p-6">
                <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                  <Type className="w-4 h-4 text-primary" /> Text Size
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: "small", label: "Small", sample: "Aa", size: "text-sm" },
                    { value: "medium", label: "Medium", sample: "Aa", size: "text-base" },
                    { value: "large", label: "Large", sample: "Aa", size: "text-lg" },
                  ].map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setFontSize(s.value)}
                      className={`flex flex-col items-center p-5 rounded-2xl border-2 transition-all ${
                        fontSize === s.value
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/20"
                      }`}
                    >
                      <span className={`${s.size} font-black text-text-primary mb-2`}>{s.sample}</span>
                      <p className="text-sm font-semibold text-text-primary">{s.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── Notifications Tab ── */}
          {activeTab === "notifications" && (
            <div className="bg-card-bg rounded-2xl border border-border p-6">
              <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" /> Notification Preferences
              </h2>
              <div className="space-y-4">
                <SettingRow
                  icon={<Bell className="w-5 h-5 text-primary" />}
                  title="Push Notifications"
                  desc="Daily learning reminders and progress updates"
                  action={<Toggle value={notifications} onChange={setNotifications} />}
                />
                <SettingRow
                  icon={<Mail className="w-5 h-5 text-blue-400" />}
                  title="Email Notifications"
                  desc="Weekly progress reports and achievement alerts"
                  action={<Toggle value={notifications} onChange={setNotifications} />}
                />
                <SettingRow
                  icon={<Sparkles className="w-5 h-5 text-amber-400" />}
                  title="AI Suggestions"
                  desc="Get personalized study recommendations"
                  action={<Toggle value={true} onChange={() => {}} />}
                />

                {!notifications && (
                  <div className="mt-4 p-4 bg-accent-orange/5 border border-accent-orange/20 rounded-xl flex items-start gap-3">
                    <BellOff className="w-5 h-5 text-accent-orange flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-text-primary">Notifications are off</p>
                      <p className="text-xs text-text-muted mt-0.5">You won&apos;t receive daily reminders or streak alerts. Turn them on to stay on track!</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Reusable Setting Row ─── */
function SettingRow({ icon, title, desc, action }: { icon: React.ReactNode; title: string; desc: string; action: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border-light hover:border-primary/10 transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center flex-shrink-0 border border-border">
          {icon}
        </div>
        <div>
          <p className="text-sm font-semibold text-text-primary">{title}</p>
          <p className="text-xs text-text-muted">{desc}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
