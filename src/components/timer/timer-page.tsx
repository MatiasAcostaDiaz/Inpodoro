"use client";

import { useState, useCallback, useTransition } from "react";
import { useTimer } from "@/hooks/use-timer";
import { startPomodoroSession, completePomodoroSession } from "@/actions/pomodoro";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Play, Pause, RotateCcw, SkipForward, Timer, Coffee, Sunset } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SessionTypeValue } from "@/types";
import type { PomodoroSession } from "@prisma/client";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface TimerPageProps {
  settings: {
    focusDuration: number;
    shortBreakDuration: number;
    longBreakDuration: number;
    longBreakInterval: number;
    soundEnabled: boolean;
    dailyGoal: number;
  };
  activeTasks: {
    id: string;
    title: string;
    estimatedPomodoros: number;
    completedPomodoros: number;
  }[];
  todaySessions: (PomodoroSession & {
    task: { id: string; title: string } | null;
  })[];
}

const sessionTypeConfig = {
  FOCUS: { label: "Enfoque", icon: Timer, color: "text-red-500", bgColor: "from-red-500 to-orange-500" },
  SHORT_BREAK: { label: "Descanso Corto", icon: Coffee, color: "text-emerald-500", bgColor: "from-emerald-500 to-teal-500" },
  LONG_BREAK: { label: "Descanso Largo", icon: Sunset, color: "text-blue-500", bgColor: "from-blue-500 to-indigo-500" },
};

export function TimerPage({ settings, activeTasks, todaySessions }: TimerPageProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string>("none");
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleComplete = useCallback(
    (type: SessionTypeValue) => {
      if (currentSessionId) {
        startTransition(async () => {
          await completePomodoroSession(currentSessionId);
          setCurrentSessionId(null);
        });
      }

      // Play notification sound
      if (settings.soundEnabled && typeof window !== "undefined") {
        try {
          const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          oscillator.frequency.value = type === "FOCUS" ? 800 : 600;
          oscillator.type = "sine";
          gainNode.gain.value = 0.3;
          oscillator.start();
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
          oscillator.stop(audioCtx.currentTime + 0.5);
        } catch {
          // Audio not available
        }
      }

      // Browser notification
      if (settings.soundEnabled && typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          new Notification("🍅 Inpodoro", {
            body:
              type === "FOCUS"
                ? "¡Pomodoro completado! Hora de descansar."
                : "¡Descanso terminado! Volvamos al foco.",
          });
        }
      }
    },
    [currentSessionId, settings.soundEnabled]
  );

  const timer = useTimer({
    focusDuration: settings.focusDuration,
    shortBreakDuration: settings.shortBreakDuration,
    longBreakDuration: settings.longBreakDuration,
    longBreakInterval: settings.longBreakInterval,
    onComplete: handleComplete,
  });

  const config = sessionTypeConfig[timer.sessionType];
  const Icon = config.icon;

  const handleStart = () => {
    startTransition(async () => {
      const durationMap: Record<SessionTypeValue, number> = {
        FOCUS: settings.focusDuration,
        SHORT_BREAK: settings.shortBreakDuration,
        LONG_BREAK: settings.longBreakDuration,
      };

      const result = await startPomodoroSession({
        taskId: selectedTaskId && selectedTaskId !== "none" ? selectedTaskId : undefined,
        type: timer.sessionType,
        duration: durationMap[timer.sessionType],
      });

      if (result.sessionId) {
        setCurrentSessionId(result.sessionId);
      }
    });

    timer.start();
  };

  const focusSessions = todaySessions.filter((s) => s.type === "FOCUS");
  const totalFocusMinutes = focusSessions.reduce((sum, s) => sum + s.duration, 0);
  const goalProgress = Math.min(
    Math.round((focusSessions.length / settings.dailyGoal) * 100),
    100
  );

  // SVG Timer Ring
  const radius = 140;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (timer.progress / 100) * circumference;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Session type tabs */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-2xl bg-muted/50 p-1 gap-1">
          {(["FOCUS", "SHORT_BREAK", "LONG_BREAK"] as SessionTypeValue[]).map((type) => {
            const typeConfig = sessionTypeConfig[type];
            const TypeIcon = typeConfig.icon;
            return (
              <button
                key={type}
                onClick={() => timer.switchSession(type)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                  timer.sessionType === type
                    ? `bg-background shadow-md ${typeConfig.color}`
                    : "text-muted-foreground hover:text-foreground"
                )}
                disabled={timer.isRunning}
              >
                <TypeIcon className="h-4 w-4" />
                {typeConfig.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr,320px] gap-8">
        {/* Timer Display */}
        <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
          <CardContent className="p-8 flex flex-col items-center">
            {/* Task selector */}
            <div className="w-full max-w-sm mb-10">
              <Select
                value={selectedTaskId}
                onValueChange={setSelectedTaskId}
                disabled={timer.isRunning}
              >
                <SelectTrigger className="h-12 bg-background/50 backdrop-blur-sm border-border/50 text-base">
                  <SelectValue placeholder="🎯 Vincular a tarea...">
                    {selectedTaskId && selectedTaskId !== "none" ? (
                      <span className="font-medium text-foreground">
                        🎯 {activeTasks.find(t => t.id === selectedTaskId)?.title || "Tarea"}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">🎯 Vincular a tarea...</span>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin tarea</SelectItem>
                  {activeTasks.map((task) => (
                    <SelectItem key={task.id} value={task.id}>
                      {task.title} ({task.completedPomodoros}/{task.estimatedPomodoros} 🍅)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* SVG Ring Timer */}
            <div className="relative w-[320px] h-[320px] mb-6">
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 320 320"
              >
                {/* Background ring */}
                <circle
                  cx="160"
                  cy="160"
                  r={radius}
                  fill="none"
                  stroke="hsl(var(--muted))"
                  strokeWidth="8"
                />
                {/* Progress ring */}
                <circle
                  cx="160"
                  cy="160"
                  r={radius}
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000 ease-linear"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop
                      offset="0%"
                      stopColor={
                        timer.sessionType === "FOCUS"
                          ? "#ef4444"
                          : timer.sessionType === "SHORT_BREAK"
                          ? "#10b981"
                          : "#3b82f6"
                      }
                    />
                    <stop
                      offset="100%"
                      stopColor={
                        timer.sessionType === "FOCUS"
                          ? "#f97316"
                          : timer.sessionType === "SHORT_BREAK"
                          ? "#14b8a6"
                          : "#6366f1"
                      }
                    />
                  </linearGradient>
                </defs>
              </svg>

              {/* Center content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Icon className={cn("h-6 w-6 mb-2", config.color)} />
                <span className="text-6xl font-bold tabular-nums tracking-tight">
                  {timer.display}
                </span>
                <span className="text-sm text-muted-foreground mt-1 font-medium">
                  {config.label}
                </span>
              </div>
            </div>

            {/* Pomodoro cycle dots */}
            <div className="flex gap-2 mb-6">
              {Array.from({ length: settings.longBreakInterval }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-3 w-3 rounded-full transition-all duration-300",
                    i < (timer.completedPomodoros % settings.longBreakInterval)
                      ? "bg-gradient-to-r from-red-500 to-orange-500 scale-110"
                      : "bg-muted"
                  )}
                />
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-xl"
                onClick={timer.reset}
                disabled={!timer.isRunning && timer.timeLeft === timer.minutes * 60 + timer.seconds}
              >
                <RotateCcw className="h-5 w-5" />
              </Button>

              <Button
                size="lg"
                className={cn(
                  "h-14 px-8 rounded-xl text-white shadow-lg transition-all duration-300",
                  `bg-gradient-to-r ${config.bgColor}`,
                  timer.isRunning
                    ? "shadow-none"
                    : "shadow-red-500/25 hover:shadow-red-500/40"
                )}
                onClick={timer.isRunning ? timer.pause : handleStart}
              >
                {timer.isRunning ? (
                  <>
                    <Pause className="h-5 w-5 mr-2" />
                    Pausar
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5 mr-2" />
                    {timer.timeLeft === 0 ? "Reiniciar" : "Iniciar"}
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-xl"
                onClick={timer.nextSession}
              >
                <SkipForward className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Today's progress */}
          <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">Progreso de Hoy</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Pomodoros</span>
                  <span className="font-medium">
                    {focusSessions.length}/{settings.dailyGoal}
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-500"
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tiempo total</span>
                  <span className="font-medium">
                    {Math.floor(totalFocusMinutes / 60)}h {totalFocusMinutes % 60}m
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Session history */}
          <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">Sesiones de Hoy</h3>
              {todaySessions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Sin sesiones todavía. ¡Empezá tu primer pomodoro!
                </p>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {todaySessions.slice(0, 10).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent/50 text-sm"
                    >
                      <div
                        className={cn(
                          "h-2 w-2 rounded-full shrink-0",
                          s.type === "FOCUS"
                            ? "bg-red-500"
                            : s.type === "SHORT_BREAK"
                            ? "bg-emerald-500"
                            : "bg-blue-500"
                        )}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-xs">
                          {s.task?.title ?? sessionTypeConfig[s.type].label}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-[10px] shrink-0">
                        {s.duration}m
                      </Badge>
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {format(new Date(s.startedAt), "HH:mm", { locale: es })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
