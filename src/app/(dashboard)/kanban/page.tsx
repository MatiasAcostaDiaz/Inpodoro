import { getKanbanTasks } from "@/actions/kanban";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kanban | Inpodoro",
  description: "Organizá tus tareas visualmente con el tablero Kanban",
};

export default async function KanbanPage() {
  const tasks = await getKanbanTasks();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Tablero Kanban</h2>
        <p className="text-muted-foreground">
          Arrastrá y soltá para mover tareas entre columnas
        </p>
      </div>

      <KanbanBoard tasks={tasks} />
    </div>
  );
}
