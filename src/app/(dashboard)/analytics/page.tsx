import { getAnalyticsData } from "@/actions/analytics";
import { AnalyticsPageClient } from "@/components/analytics/analytics-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Analíticas | Inpodoro",
  description: "Visualizá tu productividad con gráficos y métricas detalladas",
};

export default async function AnalyticsPage() {
  const data = await getAnalyticsData();
  return <AnalyticsPageClient data={data} />;
}
