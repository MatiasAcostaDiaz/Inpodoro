"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { TaskStatus } from "@prisma/client";

export async function getKanbanTasks() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  return prisma.task.findMany({
    where: { userId: session.user.id },
    include: {
      taskTags: { include: { tag: true } },
      subtasks: { orderBy: { order: "asc" } },
    },
    orderBy: { kanbanOrder: "asc" },
  });
}

export async function moveTask(
  taskId: string,
  newStatus: TaskStatus,
  newOrder: number
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const task = await prisma.task.findFirst({
    where: { id: taskId, userId: session.user.id },
  });
  if (!task) throw new Error("Tarea no encontrada");

  const updateData: Record<string, unknown> = {
    status: newStatus,
    kanbanOrder: newOrder,
  };

  // Handle completion
  if (newStatus === "DONE" && task.status !== "DONE") {
    updateData.completedAt = new Date();
    updateData.progress = 100;
  } else if (newStatus !== "DONE" && task.status === "DONE") {
    updateData.completedAt = null;
  }

  await prisma.task.update({
    where: { id: taskId },
    data: updateData,
  });

  revalidatePath("/kanban");
  revalidatePath("/tasks");
  revalidatePath("/dashboard");

  return { success: true };
}
