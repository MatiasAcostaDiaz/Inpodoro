import { redirect } from "next/navigation";

// Redirect root of (dashboard) group to /dashboard
export default function DashboardRoot() {
  redirect("/dashboard");
}
