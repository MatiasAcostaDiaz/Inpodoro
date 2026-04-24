import {
  getDashboardStats,
  getProductivityData,
  getRecentTasks,
} from "@/actions/dashboard";
import { StatsCards, FocusSummary, StreakIndicator } from "@/components/dashboard/stats-cards";
import { ProductivityChart } from "@/components/dashboard/productivity-chart";
import { RecentTasks } from "@/components/dashboard/recent-tasks";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | Inpodoro",
  description: "Tu resumen de productividad diaria",
};

export default async function DashboardPage() {
  const [stats, productivityData, recentTasks] = await Promise.all([
    getDashboardStats(),
    getProductivityData(),
    getRecentTasks(),
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          ¡Buen día! 👋
        </h2>
        <p className="text-muted-foreground">
          Acá tenés tu resumen de productividad de hoy.
        </p>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Charts + Side panels */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProductivityChart data={productivityData} />
        </div>
        <div className="space-y-6">
          <FocusSummary stats={stats} />
          <StreakIndicator stats={stats} />
        </div>
      </div>

      {/* Recent Tasks */}
      <RecentTasks tasks={recentTasks} />
    </div>
  );
}
