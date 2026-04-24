"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { updateSettingsSchema } from "@/lib/validations/settings";

export async function getSettings() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  let settings = await prisma.userSettings.findUnique({
    where: { userId: session.user.id },
  });

  if (!settings) {
    settings = await prisma.userSettings.create({
      data: { userId: session.user.id },
    });
  }

  return settings;
}

export async function updateSettings(
  formData: Record<string, unknown>
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const parsed = updateSettingsSchema.safeParse(formData);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  await prisma.userSettings.upsert({
    where: { userId: session.user.id },
    update: parsed.data,
    create: { userId: session.user.id, ...parsed.data },
  });

  revalidatePath("/settings");
  revalidatePath("/focus");
  revalidatePath("/dashboard");

  return { success: true };
}
