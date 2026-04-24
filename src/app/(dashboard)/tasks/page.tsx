import { getTasks } from "@/actions/tasks";
import { getTags } from "@/actions/tags";
import { TaskListPage } from "@/components/tasks/task-list-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tareas | Inpodoro",
  description: "Gestiona y organiza todas tus tareas",
};

export default async function TasksPage() {
  const [tasks, tags] = await Promise.all([getTasks(), getTags()]);

  return <TaskListPage tasks={tasks} tags={tags} />;
}
