import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "ON_HOLD", "DONE"]).default("BACKLOG"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  dueDate: z.date().optional().nullable(),
  estimatedPomodoros: z.number().int().min(1).max(50).default(1),
  notes: z.string().max(5000).optional(),
  tagIds: z.array(z.string()).optional(),
});

export const updateTaskSchema = createTaskSchema.partial().extend({
  id: z.string(),
  progress: z.number().int().min(0).max(100).optional(),
  completedPomodoros: z.number().int().min(0).optional(),
});

export const createSubtaskSchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  taskId: z.string(),
});

export const createTagSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(50),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color hexadecimal inválido")
    .default("#6366f1"),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateSubtaskInput = z.infer<typeof createSubtaskSchema>;
export type CreateTagInput = z.infer<typeof createTagSchema>;
