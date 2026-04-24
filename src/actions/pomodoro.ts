"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { sendTelegramMessage } from "@/lib/telegram";
import type { SessionType } from "@prisma/client";
import { startOfDay, endOfDay } from "date-fns";

export async function startPomodoroSession(data: {
  taskId?: string;
  type: SessionType;
  duration: number;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const pomodoroSession = await prisma.pomodoroSession.create({
    data: {
      type: data.type,
      duration: data.duration,
      userId: session.user.id,
      taskId: data.taskId || null,
    },
  });

  return { success: true, sessionId: pomodoroSession.id };
}

export async function completePomodoroSession(sessionId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const pomodoroSession = await prisma.pomodoroSession.findFirst({
    where: { id: sessionId, userId: session.user.id },
  });
  if (!pomodoroSession) throw new Error("Sesión no encontrada");

  await prisma.pomodoroSession.update({
    where: { id: sessionId },
    data: {
      completed: true,
      endedAt: new Date(),
    },
  });

  // Update task pomodoro count if session is a FOCUS type
  let taskTitle: string | null = null;
  if (pomodoroSession.type === "FOCUS" && pomodoroSession.taskId) {
    const task = await prisma.task.update({
      where: { id: pomodoroSession.taskId },
      data: {
        completedPomodoros: { increment: 1 },
        totalFocusedMinutes: { increment: pomodoroSession.duration },
      },
    });
    taskTitle = task.title;
  }

  // Send Telegram notification (fire-and-forget, never blocks)
  if (pomodoroSession.type === "FOCUS") {
    const activity = taskTitle ?? "sesión libre";
    sendTelegramMessage(
      `✅ <b>Pomodoro completado</b>\n\n🍅 ${pomodoroSession.duration} min de enfoque\n📋 Actividad: ${activity}\n\n¡Hora de descansar! ☕`
    ).catch((err) => console.error("[Telegram] Fire-and-forget error:", err));
  } else {
    const breakType =
      pomodoroSession.type === "SHORT_BREAK" ? "corto" : "largo";
    sendTelegramMessage(
      `☕ <b>Descanso ${breakType} terminado</b>\n\n⏱️ ${pomodoroSession.duration} min\n\n¡Volvamos al foco! 🔥`
    ).catch((err) => console.error("[Telegram] Fire-and-forget error:", err));
  }

  revalidatePath("/focus");
  revalidatePath("/dashboard");
  revalidatePath("/tasks");

  return { success: true };
}

export async function getSessionsToday() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const today = new Date();

  return prisma.pomodoroSession.findMany({
    where: {
      userId: session.user.id,
      completed: true,
      startedAt: {
        gte: startOfDay(today),
        lte: endOfDay(today),
      },
    },
    include: {
      task: { select: { id: true, title: true } },
    },
    orderBy: { startedAt: "desc" },
    take: 20,
  });
}

export async function getActiveTasks() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  return prisma.task.findMany({
    where: {
      userId: session.user.id,
      status: { in: ["TODO", "IN_PROGRESS"] },
    },
    select: { id: true, title: true, estimatedPomodoros: true, completedPomodoros: true },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
}

export async function getUserTimerSettings() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const settings = await prisma.userSettings.findUnique({
    where: { userId: session.user.id },
  });

  return {
    focusDuration: settings?.focusDuration ?? 25,
    shortBreakDuration: settings?.shortBreakDuration ?? 5,
    longBreakDuration: settings?.longBreakDuration ?? 15,
    longBreakInterval: settings?.longBreakInterval ?? 4,
    soundEnabled: settings?.soundEnabled ?? true,
    dailyGoal: settings?.dailyPomodoroGoal ?? 8,
  };
}
