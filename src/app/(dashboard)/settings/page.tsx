import { getSettings } from "@/actions/settings";
import { SettingsPageClient } from "@/components/settings/settings-page";
import { isTelegramConfigured } from "@/lib/telegram";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ajustes | Inpodoro",
  description: "Configurá tu experiencia de productividad en Inpodoro",
};

export default async function SettingsPage() {
  const settings = await getSettings();
  const telegramConfigured = isTelegramConfigured();
  return (
    <SettingsPageClient
      settings={settings}
      telegramConfigured={telegramConfigured}
    />
  );
}
