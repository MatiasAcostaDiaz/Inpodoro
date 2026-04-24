"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { SessionTypeValue, TimerConfig } from "@/types";

interface UseTimerOptions extends TimerConfig {
  onComplete: (type: SessionTypeValue) => void;
}

/**
 * Pomodoro timer hook using absolute timestamps instead of tick counting.
 *
 * Why: browsers aggressively throttle setInterval in background tabs
 * (Chrome: 1 tick/min, Safari: even worse). By storing the target endTime
 * and computing remaining = endTime - Date.now() on each tick, the timer
 * stays accurate regardless of throttling. When the tab regains focus,
 * the very next tick shows the correct remaining time.
 */
export function useTimer({
  focusDuration,
  shortBreakDuration,
  longBreakDuration,
  longBreakInterval,
  onComplete,
}: UseTimerOptions) {
  const [sessionType, setSessionType] = useState<SessionTypeValue>("FOCUS");
  const [timeLeft, setTimeLeft] = useState(focusDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  // Absolute timestamp when the timer should hit zero
  const endTimeRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasCompletedRef = useRef(false);

  const getDuration = useCallback(
    (type: SessionTypeValue) => {
      switch (type) {
        case "FOCUS":
          return focusDuration * 60;
        case "SHORT_BREAK":
          return shortBreakDuration * 60;
        case "LONG_BREAK":
          return longBreakDuration * 60;
      }
    },
    [focusDuration, shortBreakDuration, longBreakDuration]
  );

  const totalTime = useCallback(
    () => getDuration(sessionType),
    [sessionType, getDuration]
  );

  // ── Core timer effect ──────────────────────────────────
  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Set absolute end time when starting
    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + timeLeft * 1000;
    }

    const tick = () => {
      const now = Date.now();
      const end = endTimeRef.current!;
      const remaining = Math.round((end - now) / 1000);

      if (remaining <= 0) {
        setTimeLeft(0);
        setIsRunning(false);
        endTimeRef.current = null;

        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          onComplete(sessionType);

          if (sessionType === "FOCUS") {
            setCompletedPomodoros((p) => p + 1);
          }
        }
        return;
      }

      setTimeLeft(remaining);
    };

    // Run immediately to catch up after tab switch
    tick();

    // Use a 250ms interval — fast enough for smooth UI,
    // and the timestamp math keeps it accurate even if throttled
    intervalRef.current = setInterval(tick, 250);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, sessionType, onComplete, timeLeft]);

  // ── Sync on visibility change (tab focus/blur) ─────────
  useEffect(() => {
    const handleVisibility = () => {
      if (
        document.visibilityState === "visible" &&
        isRunning &&
        endTimeRef.current
      ) {
        const remaining = Math.round(
          (endTimeRef.current - Date.now()) / 1000
        );

        if (remaining <= 0) {
          setTimeLeft(0);
          setIsRunning(false);
          endTimeRef.current = null;

          if (!hasCompletedRef.current) {
            hasCompletedRef.current = true;
            onComplete(sessionType);
            if (sessionType === "FOCUS") {
              setCompletedPomodoros((p) => p + 1);
            }
          }
        } else {
          setTimeLeft(remaining);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [isRunning, sessionType, onComplete]);

  // ── Controls ───────────────────────────────────────────
  const start = useCallback(() => {
    hasCompletedRef.current = false;
    endTimeRef.current = Date.now() + timeLeft * 1000;
    setIsRunning(true);
  }, [timeLeft]);

  const pause = useCallback(() => {
    // Snapshot the remaining time so we can resume from it
    if (endTimeRef.current) {
      const remaining = Math.max(
        0,
        Math.round((endTimeRef.current - Date.now()) / 1000)
      );
      setTimeLeft(remaining);
    }
    endTimeRef.current = null;
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    setTimeLeft(totalTime());
    hasCompletedRef.current = false;
  }, [totalTime]);

  const switchSession = useCallback(
    (type: SessionTypeValue) => {
      setIsRunning(false);
      endTimeRef.current = null;
      setSessionType(type);
      hasCompletedRef.current = false;
      setTimeLeft(getDuration(type));
    },
    [getDuration]
  );

  const nextSession = useCallback(() => {
    hasCompletedRef.current = false;
    if (sessionType === "FOCUS") {
      const count = completedPomodoros;
      if (count > 0 && count % longBreakInterval === 0) {
        switchSession("LONG_BREAK");
      } else {
        switchSession("SHORT_BREAK");
      }
    } else {
      switchSession("FOCUS");
    }
  }, [sessionType, completedPomodoros, longBreakInterval, switchSession]);

  // ── Derived values ─────────────────────────────────────
  const progress = ((totalTime() - timeLeft) / totalTime()) * 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const display = `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;

  return {
    sessionType,
    timeLeft,
    isRunning,
    completedPomodoros,
    progress,
    display,
    minutes,
    seconds,
    start,
    pause,
    reset,
    switchSession,
    nextSession,
  };
}
