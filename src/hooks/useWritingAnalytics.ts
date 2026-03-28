"use client";

import { useRef, useCallback, useState } from "react";

export interface WritingSnapshot {
  timestamp: number;
  wordCount: number;
  content: string;
}

export interface WritingEvent {
  type: "keystroke" | "paste" | "delete" | "idle_start" | "idle_end" | "focus" | "blur";
  timestamp: number;
  data?: string; // e.g. pasted text length, key pressed
}

export interface WritingAnalytics {
  totalKeystrokes: number;
  totalPastes: number;
  pastedChars: number;
  totalDeletes: number;
  wordCount: number;
  revisionCount: number;
  activeTimeMs: number;
  idleTimeMs: number;
  snapshots: WritingSnapshot[];
  events: WritingEvent[];
  startedAt: number;
  lastEditedAt: number;
}

const IDLE_THRESHOLD_MS = 5000; // 5 seconds of no typing = idle
const SNAPSHOT_INTERVAL_MS = 30000; // Take a snapshot every 30 seconds of active writing

export function useWritingAnalytics() {
  const analyticsRef = useRef<WritingAnalytics>({
    totalKeystrokes: 0,
    totalPastes: 0,
    pastedChars: 0,
    totalDeletes: 0,
    wordCount: 0,
    revisionCount: 0,
    activeTimeMs: 0,
    idleTimeMs: 0,
    snapshots: [],
    events: [],
    startedAt: Date.now(),
    lastEditedAt: Date.now(),
  });

  const lastKeystrokeRef = useRef<number>(Date.now());
  const activeStartRef = useRef<number>(Date.now());
  const idleStartRef = useRef<number | null>(null);
  const lastSnapshotRef = useRef<number>(Date.now());
  const isIdleRef = useRef(false);

  const [liveStats, setLiveStats] = useState({
    wordCount: 0,
    totalKeystrokes: 0,
    totalPastes: 0,
    activeMinutes: 0,
    pastedChars: 0,
  });

  const updateLiveStats = useCallback(() => {
    const a = analyticsRef.current;
    setLiveStats({
      wordCount: a.wordCount,
      totalKeystrokes: a.totalKeystrokes,
      totalPastes: a.totalPastes,
      activeMinutes: Math.round(a.activeTimeMs / 60000),
      pastedChars: a.pastedChars,
    });
  }, []);

  const countWords = useCallback((text: string) => {
    return text.trim().split(/\s+/).filter(Boolean).length;
  }, []);

  const handleIdleCheck = useCallback((now: number) => {
    const gap = now - lastKeystrokeRef.current;

    if (gap >= IDLE_THRESHOLD_MS && !isIdleRef.current) {
      // Transition to idle
      isIdleRef.current = true;
      idleStartRef.current = now;
      // Add active time up to last keystroke
      analyticsRef.current.activeTimeMs += lastKeystrokeRef.current - activeStartRef.current;
      analyticsRef.current.events.push({ type: "idle_start", timestamp: now });
    }

    if (gap < IDLE_THRESHOLD_MS && isIdleRef.current) {
      // Coming back from idle
      isIdleRef.current = false;
      if (idleStartRef.current) {
        analyticsRef.current.idleTimeMs += now - idleStartRef.current;
      }
      activeStartRef.current = now;
      analyticsRef.current.events.push({ type: "idle_end", timestamp: now });
    }
  }, []);

  const maybeSnapshot = useCallback((content: string, now: number) => {
    if (now - lastSnapshotRef.current >= SNAPSHOT_INTERVAL_MS) {
      analyticsRef.current.snapshots.push({
        timestamp: now,
        wordCount: countWords(content),
        content: content.slice(0, 5000), // Cap snapshot size
      });
      analyticsRef.current.revisionCount++;
      lastSnapshotRef.current = now;
    }
  }, [countWords]);

  // Attach to a textarea's onKeyDown
  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const now = Date.now();
    handleIdleCheck(now);

    if (e.key === "Backspace" || e.key === "Delete") {
      analyticsRef.current.totalDeletes++;
      analyticsRef.current.events.push({ type: "delete", timestamp: now });
    } else if (e.key.length === 1) {
      // Single character key (not modifier)
      analyticsRef.current.totalKeystrokes++;
    }

    lastKeystrokeRef.current = now;
    analyticsRef.current.lastEditedAt = now;
  }, [handleIdleCheck]);

  // Attach to a textarea's onPaste
  const onPaste = useCallback((e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const now = Date.now();
    const pastedText = e.clipboardData.getData("text");
    const charCount = pastedText.length;

    analyticsRef.current.totalPastes++;
    analyticsRef.current.pastedChars += charCount;
    analyticsRef.current.events.push({
      type: "paste",
      timestamp: now,
      data: `${charCount} chars`,
    });
    analyticsRef.current.lastEditedAt = now;
    lastKeystrokeRef.current = now;

    // Delayed update for live stats
    setTimeout(updateLiveStats, 50);
  }, [updateLiveStats]);

  // Call on every content change (onChange)
  const onContentChange = useCallback((content: string) => {
    const now = Date.now();
    analyticsRef.current.wordCount = countWords(content);
    maybeSnapshot(content, now);
    updateLiveStats();
  }, [countWords, maybeSnapshot, updateLiveStats]);

  const onFocus = useCallback(() => {
    const now = Date.now();
    activeStartRef.current = now;
    analyticsRef.current.events.push({ type: "focus", timestamp: now });
  }, []);

  const onBlur = useCallback(() => {
    const now = Date.now();
    if (!isIdleRef.current) {
      analyticsRef.current.activeTimeMs += now - activeStartRef.current;
    }
    analyticsRef.current.events.push({ type: "blur", timestamp: now });
    updateLiveStats();
  }, [updateLiveStats]);

  // Take a final snapshot and return all analytics
  const finalize = useCallback((content: string): WritingAnalytics => {
    const now = Date.now();
    // Add remaining active time
    if (!isIdleRef.current) {
      analyticsRef.current.activeTimeMs += now - activeStartRef.current;
    }
    // Final snapshot
    analyticsRef.current.snapshots.push({
      timestamp: now,
      wordCount: countWords(content),
      content: content.slice(0, 5000),
    });
    analyticsRef.current.revisionCount++;
    analyticsRef.current.wordCount = countWords(content);
    return { ...analyticsRef.current };
  }, [countWords]);

  // Reset for a new session
  const reset = useCallback(() => {
    const now = Date.now();
    analyticsRef.current = {
      totalKeystrokes: 0,
      totalPastes: 0,
      pastedChars: 0,
      totalDeletes: 0,
      wordCount: 0,
      revisionCount: 0,
      activeTimeMs: 0,
      idleTimeMs: 0,
      snapshots: [],
      events: [],
      startedAt: now,
      lastEditedAt: now,
    };
    lastKeystrokeRef.current = now;
    activeStartRef.current = now;
    idleStartRef.current = null;
    lastSnapshotRef.current = now;
    isIdleRef.current = false;
    updateLiveStats();
  }, [updateLiveStats]);

  return {
    onKeyDown,
    onPaste,
    onContentChange,
    onFocus,
    onBlur,
    finalize,
    reset,
    liveStats,
    analyticsRef,
  };
}
