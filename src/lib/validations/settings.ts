import { z } from "zod";

export const updateSettingsSchema = z.object({
  focusDuration: z.number().int().min(1).max(120).optional(),
  shortBreakDuration: z.number().int().min(1).max(60).optional(),
  longBreakDuration: z.number().int().min(1).max(60).optional(),
  longBreakInterval: z.number().int().min(1).max(10).optional(),
  dailyPomodoroGoal: z.number().int().min(1).max(20).optional(),
  soundEnabled: z.boolean().optional(),
  notificationsEnabled: z.boolean().optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  productiveDayStart: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Formato inválido (HH:MM)")
    .optional(),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
