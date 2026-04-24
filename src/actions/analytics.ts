"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  subDays,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  format,
} from "date-fns";
import type { AnalyticsData } from "@/types";

export async function getAnalyticsData(): Promise<AnalyticsData> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const userId = session.user.id;
  const today = new Date();
  const thirtyDaysAgo = subDays(today, 30);
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

  // Pomodoros by day (last 30 days)
  const sessions = await prisma.pomodoroSession.findMany({
    where: {
      userId,
      type: "FOCUS",
      completed: true,
      startedAt: { gte: thirtyDaysAgo },
    },
    select: { startedAt: true, duration: true },
  });

  const pomodorosByDay: Record<string, number> = {};
  const focusMinutesByDay: Record<string, number> = {};

  for (let i = 29; i >= 0; i--) {
    const date = format(subDays(today, i), "yyyy-MM-dd");
    pomodorosByDay[date] = 0;
    focusMinutesByDay[date] = 0;
  }

  sessions.forEach((s) => {
    const date = format(s.startedAt, "yyyy-MM-dd");
    if (pomodorosByDay[date] !== undefined) {
      pomodorosByDay[date]++;
      focusMinutesByDay[date] += s.duration;
    }
  });

  // Focus hours by week (last 4 weeks)
  const focusHoursByWeek: { week: string; hours: number }[] = [];
  for (let w = 3; w >= 0; w--) {
    const wStart = startOfWeek(subDays(today, w * 7), { weekStartsOn: 1 });
    const wEnd = endOfWeek(subDays(today, w * 7), { weekStartsOn: 1 });
    const weekSessions = await prisma.pomodoroSession.findMany({
      where: {
        userId,
        type: "FOCUS",
        completed: true,
        startedAt: { gte: wStart, lte: wEnd },
      },
      select: { duration: true },
    });
    const totalMinutes = weekSessions.reduce((sum, s) => sum + s.duration, 0);
    focusHoursByWeek.push({
      week: `Sem ${4 - w}`,
      hours: Math.round((totalMinutes / 60) * 10) / 10,
    });
  }

  // Tasks by priority
  const [lowTasks, mediumTasks, highTasks] = await Promise.all([
    prisma.task.count({ where: { userId, priority: "LOW" } }),
    prisma.task.count({ where: { userId, priority: "MEDIUM" } }),
    prisma.task.count({ where: { userId, priority: "HIGH" } }),
  ]);

  // Completion rate
  const totalTasks = await prisma.task.count({ where: { userId } });
  const completedTasks = await prisma.task.count({
    where: { userId, status: "DONE" },
  });
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Tasks completed this week
  const tasksCompletedThisWeek = await prisma.task.count({
    where: {
      userId,
      status: "DONE",
      completedAt: { gte: weekStart, lte: weekEnd },
    },
  });

  // Avg pomodoros per task
  const tasksWithPomodoros = await prisma.task.findMany({
    where: { userId, completedPomodoros: { gt: 0 } },
    select: { completedPomodoros: true },
  });
  const avgPomodorosPerTask =
    tasksWithPomodoros.length > 0
      ? Math.round(
          (tasksWithPomodoros.reduce(
            (sum, t) => sum + t.completedPomodoros,
            0
          ) /
            tasksWithPomodoros.length) *
            10
        ) / 10
      : 0;

  // Total focus hours
  const allSessions = await prisma.pomodoroSession.aggregate({
    where: { userId, type: "FOCUS", completed: true },
    _sum: { duration: true },
  });
  const totalFocusHours =
    Math.round(((allSessions._sum.duration ?? 0) / 60) * 10) / 10;

  return {
    pomodorosByDay: Object.entries(pomodorosByDay).map(([date, count]) => ({
      date: format(new Date(date), "d/M"),
      count,
    })),
    focusHoursByWeek,
    tasksByPriority: [
      { priority: "Alta", count: highTasks },
      { priority: "Media", count: mediumTasks },
      { priority: "Baja", count: lowTasks },
    ],
    completionRate,
    avgPomodorosPerTask,
    totalFocusHours,
    tasksCompletedThisWeek,
  };
}
