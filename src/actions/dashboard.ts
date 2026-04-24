"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  startOfDay,
  endOfDay,
  subDays,
  startOfWeek,
  format,
} from "date-fns";
import type { DashboardStats, ProductivityDay } from "@/types";

export async function getDashboardStats(): Promise<DashboardStats> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const userId = session.user.id;
  const today = new Date();
  const todayStart = startOfDay(today);
  const todayEnd = endOfDay(today);

  const [
    totalTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    todaySessions,
    settings,
    weekStart,
  ] = await Promise.all([
    prisma.task.count({ where: { userId } }),
    prisma.task.count({
      where: { userId, status: { in: ["BACKLOG", "TODO"] } },
    }),
    prisma.task.count({
      where: { userId, status: "IN_PROGRESS" },
    }),
    prisma.task.count({
      where: { userId, status: "DONE" },
    }),
    prisma.pomodoroSession.findMany({
      where: {
        userId,
        type: "FOCUS",
        completed: true,
        startedAt: { gte: todayStart, lte: todayEnd },
      },
    }),
    prisma.userSettings.findUnique({ where: { userId } }),
    Promise.resolve(startOfWeek(today, { weekStartsOn: 1 })),
  ]);

  const todayPomodoros = todaySessions.length;
  const todayFocusMinutes = todaySessions.reduce(
    (sum, s) => sum + s.duration,
    0
  );

  // Calculate weekly streak (days with at least 1 pomodoro in last 7 days)
  const last7Days = await prisma.pomodoroSession.groupBy({
    by: ["startedAt"],
    where: {
      userId,
      type: "FOCUS",
      completed: true,
      startedAt: { gte: subDays(today, 7) },
    },
  });

  const uniqueDays = new Set(
    last7Days.map((s) => format(s.startedAt, "yyyy-MM-dd"))
  );

  const overallProgress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    todayPomodoros,
    todayFocusMinutes,
    dailyGoal: settings?.dailyPomodoroGoal ?? 8,
    weeklyStreak: uniqueDays.size,
    overallProgress,
  };
}

export async function getProductivityData(): Promise<ProductivityDay[]> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const userId = session.user.id;
  const days: ProductivityDay[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);

    const [sessions, tasksCompleted] = await Promise.all([
      prisma.pomodoroSession.findMany({
        where: {
          userId,
          type: "FOCUS",
          completed: true,
          startedAt: { gte: dayStart, lte: dayEnd },
        },
      }),
      prisma.task.count({
        where: {
          userId,
          status: "DONE",
          completedAt: { gte: dayStart, lte: dayEnd },
        },
      }),
    ]);

    days.push({
      date: format(date, "EEE"),
      pomodoros: sessions.length,
      focusMinutes: sessions.reduce((sum, s) => sum + s.duration, 0),
      tasksCompleted,
    });
  }

  return days;
}

export async function getRecentTasks() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  return prisma.task.findMany({
    where: {
      userId: session.user.id,
      status: { not: "DONE" },
    },
    include: {
      taskTags: { include: { tag: true } },
    },
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
    take: 5,
  });
}
