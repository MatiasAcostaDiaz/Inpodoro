"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function addSubtask(taskId: string, title: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const task = await prisma.task.findFirst({
    where: { id: taskId, userId: session.user.id },
    include: { subtasks: true },
  });
  if (!task) throw new Error("Tarea no encontrada");

  const subtask = await prisma.subtask.create({
    data: {
      title,
      taskId,
      order: task.subtasks.length,
    },
  });

  // Update task progress based on subtasks completion
  await updateTaskProgress(taskId);

  revalidatePath("/tasks");
  revalidatePath("/kanban");
  return { success: true, subtask };
}

export async function toggleSubtask(subtaskId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const subtask = await prisma.subtask.findUnique({
    where: { id: subtaskId },
    include: { task: true },
  });
  if (!subtask || subtask.task.userId !== session.user.id) {
    throw new Error("Subtarea no encontrada");
  }

  await prisma.subtask.update({
    where: { id: subtaskId },
    data: { completed: !subtask.completed },
  });

  await updateTaskProgress(subtask.taskId);

  revalidatePath("/tasks");
  revalidatePath("/kanban");
  return { success: true };
}

export async function deleteSubtask(subtaskId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const subtask = await prisma.subtask.findUnique({
    where: { id: subtaskId },
    include: { task: true },
  });
  if (!subtask || subtask.task.userId !== session.user.id) {
    throw new Error("Subtarea no encontrada");
  }

  await prisma.subtask.delete({ where: { id: subtaskId } });
  await updateTaskProgress(subtask.taskId);

  revalidatePath("/tasks");
  return { success: true };
}

async function updateTaskProgress(taskId: string) {
  const subtasks = await prisma.subtask.findMany({ where: { taskId } });

  if (subtasks.length === 0) return;

  const completed = subtasks.filter((s) => s.completed).length;
  const progress = Math.round((completed / subtasks.length) * 100);

  await prisma.task.update({
    where: { id: taskId },
    data: { progress },
  });
}
