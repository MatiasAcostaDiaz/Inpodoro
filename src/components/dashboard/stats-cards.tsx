import {
  ListTodo,
  PlayCircle,
  CheckCircle2,
  Timer,
  Clock,
  Target,
  Flame,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      label: "Tareas Pendientes",
      value: stats.pendingTasks,
      icon: ListTodo,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
    {
      label: "En Progreso",
      value: stats.inProgressTasks,
      icon: PlayCircle,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      label: "Completadas",
      value: stats.completedTasks,
      icon: CheckCircle2,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      label: "Pomodoros Hoy",
      value: `${stats.todayPomodoros}/${stats.dailyGoal}`,
      icon: Timer,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    },
  ];

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card
          key={card.label}
          className="border-border/40 bg-card/60 backdrop-blur-sm hover:bg-card/80 transition-all duration-300"
        >
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs lg:text-sm text-muted-foreground font-medium">
                  {card.label}
                </p>
                <p className="text-2xl lg:text-3xl font-bold mt-1">
                  {card.value}
                </p>
              </div>
              <div className={`${card.bgColor} p-2.5 lg:p-3 rounded-xl`}>
                <card.icon className={`h-5 w-5 lg:h-6 lg:w-6 ${card.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function FocusSummary({ stats }: StatsCardsProps) {
  const focusHours = Math.floor(stats.todayFocusMinutes / 60);
  const focusMins = stats.todayFocusMinutes % 60;
  const goalProgress = Math.min(
    Math.round((stats.todayPomodoros / stats.dailyGoal) * 100),
    100
  );
  const remaining = Math.max(stats.dailyGoal - stats.todayPomodoros, 0);

  return (
    <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-red-500" />
          <h3 className="font-semibold">Enfoque de Hoy</h3>
        </div>
        <div className="space-y-4">
          <div>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-3xl font-bold">
                {focusHours > 0 ? `${focusHours}h ` : ""}
                {focusMins}m
              </span>
              <span className="text-sm text-muted-foreground">de enfoque</span>
            </div>
            <Progress value={goalProgress} className="h-2" />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {stats.todayPomodoros} de {stats.dailyGoal} pomodoros
            </span>
            <span className="font-medium">{goalProgress}%</span>
          </div>
          {remaining > 0 && (
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Target className="h-3.5 w-3.5" />
              Te faltan {remaining} pomodoros para tu meta
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function StreakIndicator({ stats }: StatsCardsProps) {
  return (
    <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="h-5 w-5 text-orange-500" />
          <h3 className="font-semibold">Racha Semanal</h3>
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-4xl font-bold">{stats.weeklyStreak}</span>
          <span className="text-sm text-muted-foreground">días activos</span>
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className={`h-2.5 flex-1 rounded-full transition-colors ${
                i < stats.weeklyStreak
                  ? "bg-gradient-to-r from-orange-500 to-red-500"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
          <TrendingUp className="h-3.5 w-3.5" />
          <span>{stats.overallProgress}% progreso general</span>
        </div>
      </CardContent>
    </Card>
  );
}
