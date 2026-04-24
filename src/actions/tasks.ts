"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { createTaskSchema, updateTaskSchema } from "@/lib/validations/task";
import type { TaskStatus, Priority } from "@prisma/client";

export async function createTask(formData: {
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: Date | null;
  estimatedPomodoros?: number;
  notes?: string;
  tagIds?: string[];
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const parsed = createTaskSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const { tagIds, ...data } = parsed.data;

  // Get max kanbanOrder for the status
  const maxOrder = await prisma.task.aggregate({
    where: { userId: session.user.id, status: data.status as TaskStatus },
    _max: { kanbanOrder: true },
  });

  const task = await prisma.task.create({
    data: {
      ...data,
      status: data.status as TaskStatus,
      priority: data.priority as Priority,
      userId: session.user.id,
      kanbanOrder: (maxOrder._max.kanbanOrder ?? 0) + 1,
      taskTags: tagIds?.length
        ? { create: tagIds.map((tagId) => ({ tagId })) }
        : undefined,
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/kanban");
  revalidatePath("/dashboard");

  return { success: true, task };
}

export async function updateTask(formData: {
  id: string;
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: Date | null;
  estimatedPomodoros?: number;
  progress?: number;
  notes?: string;
  tagIds?: string[];
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const { tagIds, ...data } = formData;

  // Verify task belongs to user
  const existingTask = await prisma.task.findFirst({
    where: { id: data.id, userId: session.user.id },
  });
  if (!existingTask) throw new Error("Tarea no encontrada");

  // Handle completion
  const updateData: Record<string, unknown> = { ...data };
  if (data.status === "DONE" && existingTask.status !== "DONE") {
    updateData.completedAt = new Date();
    updateData.progress = 100;
  } else if (data.status && data.status !== "DONE" && existingTask.status === "DONE") {
    updateData.completedAt = null;
  }

  // Clean up undefined fields
  Object.keys(updateData).forEach((key) => {
    if (updateData[key] === undefined) delete updateData[key];
  });

  await prisma.task.update({
    where: { id: data.id },
    data: {
      ...updateData,
      ...(tagIds !== undefined
        ? {
            taskTags: {
              deleteMany: {},
              create: tagIds.map((tagId) => ({ tagId })),
            },
          }
        : {}),
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/kanban");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function deleteTask(taskId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  await prisma.task.deleteMany({
    where: { id: taskId, userId: session.user.id },
  });

  revalidatePath("/tasks");
  revalidatePath("/kanban");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function toggleTaskComplete(taskId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const task = await prisma.task.findFirst({
    where: { id: taskId, userId: session.user.id },
  });
  if (!task) throw new Error("Tarea no encontrada");

  const isDone = task.status === "DONE";

  await prisma.task.update({
    where: { id: taskId },
    data: {
      status: isDone ? "TODO" : "DONE",
      progress: isDone ? task.progress : 100,
      completedAt: isDone ? null : new Date(),
    },
  });

  revalidatePath("/tasks");
  revalidatePath("/kanban");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function getTasks(filters?: {
  status?: string;
  priority?: string;
  search?: string;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const where: Record<string, unknown> = { userId: session.user.id };

  if (filters?.status && filters.status !== "ALL") {
    where.status = filters.status;
  }
  if (filters?.priority && filters.priority !== "ALL") {
    where.priority = filters.priority;
  }
  if (filters?.search) {
    where.title = { contains: filters.search, mode: "insensitive" };
  }

  return prisma.task.findMany({
    where,
    include: {
      subtasks: { orderBy: { order: "asc" } },
      taskTags: { include: { tag: true } },
    },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
}

export async function getTaskById(taskId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  return prisma.task.findFirst({
    where: { id: taskId, userId: session.user.id },
    include: {
      subtasks: { orderBy: { order: "asc" } },
      taskTags: { include: { tag: true } },
      pomodoroSessions: {
        where: { type: "FOCUS", completed: true },
        orderBy: { startedAt: "desc" },
        take: 10,
      },
    },
  });
}
