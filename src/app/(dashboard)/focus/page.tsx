import {
  getSessionsToday,
  getActiveTasks,
  getUserTimerSettings,
} from "@/actions/pomodoro";
import { TimerPage } from "@/components/timer/timer-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enfoque | Inpodoro",
  description: "Temporizador Pomodoro para maximizar tu productividad",
};

export default async function FocusPage() {
  const [settings, activeTasks, todaySessions] = await Promise.all([
    getUserTimerSettings(),
    getActiveTasks(),
    getSessionsToday(),
  ]);

  return <TimerPage settings={settings} activeTasks={activeTasks} todaySessions={todaySessions} />;
}
