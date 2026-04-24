"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskDialog } from "./task-dialog";
import {
  Plus,
  MoreHorizontal,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  Search,
  Timer,
  ListFilter,
} from "lucide-react";
import { toggleTaskComplete, deleteTask } from "@/actions/tasks";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { TaskWithRelations } from "@/types";
import type { Tag } from "@prisma/client";

interface TaskListPageProps {
  tasks: TaskWithRelations[];
  tags: Tag[];
}

const priorityColors = {
  LOW: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  MEDIUM: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  HIGH: "bg-red-500/10 text-red-500 border-red-500/20",
};

const priorityLabels = { LOW: "Baja", MEDIUM: "Media", HIGH: "Alta" };

const statusLabels: Record<string, string> = {
  BACKLOG: "Backlog",
  TODO: "Por Hacer",
  IN_PROGRESS: "En Progreso",
  ON_HOLD: "En Pausa",
  DONE: "Hecho",
};

const statusColors: Record<string, string> = {
  BACKLOG: "text-zinc-500",
  TODO: "text-blue-500",
  IN_PROGRESS: "text-amber-500",
  ON_HOLD: "text-purple-500",
  DONE: "text-emerald-500",
};

export function TaskListPage({ tasks, tags }: TaskListPageProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskWithRelations | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [isPending, startTransition] = useTransition();

  const filteredTasks = tasks.filter((task) => {
    if (search && !task.title.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (statusFilter !== "ALL" && task.status !== statusFilter) return false;
    if (priorityFilter !== "ALL" && task.priority !== priorityFilter)
      return false;
    return true;
  });

  const handleEdit = (task: TaskWithRelations) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const handleNew = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  const handleToggle = (taskId: string) => {
    startTransition(async () => {
      await toggleTaskComplete(taskId);
    });
  };

  const handleDelete = (taskId: string) => {
    startTransition(async () => {
      await deleteTask(taskId);
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Tareas</h2>
          <p className="text-muted-foreground">
            {tasks.length} tareas en total · {filteredTasks.length} mostrando
          </p>
        </div>
        <Button
          onClick={handleNew}
          className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white shadow-lg shadow-red-500/25"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nueva Tarea
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar tareas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <ListFilter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value="BACKLOG">Backlog</SelectItem>
            <SelectItem value="TODO">Por Hacer</SelectItem>
            <SelectItem value="IN_PROGRESS">En Progreso</SelectItem>
            <SelectItem value="ON_HOLD">En Pausa</SelectItem>
            <SelectItem value="DONE">Hecho</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-full sm:w-[140px]">
            <SelectValue placeholder="Prioridad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todas</SelectItem>
            <SelectItem value="HIGH">🔴 Alta</SelectItem>
            <SelectItem value="MEDIUM">🟡 Media</SelectItem>
            <SelectItem value="LOW">🟢 Baja</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <Card className="p-12 text-center border-border/40">
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-2xl bg-muted p-4">
              <ListFilter className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold">No hay tareas</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {search || statusFilter !== "ALL" || priorityFilter !== "ALL"
                ? "No se encontraron tareas con los filtros seleccionados"
                : "Creá tu primera tarea para empezar a ser productivo"}
            </p>
            {!search && statusFilter === "ALL" && (
              <Button onClick={handleNew} variant="outline" className="mt-2">
                <Plus className="h-4 w-4 mr-2" /> Crear Tarea
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-2">
          {filteredTasks.map((task) => (
            <Card
              key={task.id}
              className={cn(
                "p-4 border-border/40 hover:bg-accent/30 transition-all duration-200 cursor-pointer group",
                task.status === "DONE" && "opacity-60"
              )}
              onClick={() => handleEdit(task)}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggle(task.id);
                  }}
                  className="mt-0.5 shrink-0"
                >
                  <CheckCircle2
                    className={cn(
                      "h-5 w-5 transition-colors",
                      task.status === "DONE"
                        ? "text-emerald-500 fill-emerald-500"
                        : "text-muted-foreground/40 hover:text-emerald-500"
                    )}
                  />
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3
                      className={cn(
                        "font-medium",
                        task.status === "DONE" && "line-through"
                      )}
                    >
                      {task.title}
                    </h3>
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] px-1.5 py-0",
                        priorityColors[task.priority]
                      )}
                    >
                      {priorityLabels[task.priority]}
                    </Badge>
                    <span
                      className={cn(
                        "text-[11px] font-medium",
                        statusColors[task.status]
                      )}
                    >
                      {statusLabels[task.status]}
                    </span>
                  </div>

                  {task.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                      {task.description}
                    </p>
                  )}

                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    {task.dueDate && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(task.dueDate), "d MMM", {
                          locale: es,
                        })}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Timer className="h-3 w-3" />
                      {task.completedPomodoros}/{task.estimatedPomodoros} 🍅
                    </span>
                    {task.subtasks.length > 0 && (
                      <span className="text-xs text-muted-foreground">
                        ✓ {task.subtasks.filter((s) => s.completed).length}/
                        {task.subtasks.length}
                      </span>
                    )}
                    {task.taskTags.slice(0, 3).map(({ tag }) => (
                      <span
                        key={tag.id}
                        className="text-[10px] px-1.5 py-0.5 rounded-md font-medium"
                        style={{
                          backgroundColor: `${tag.color}20`,
                          color: tag.color,
                        }}
                      >
                        {tag.name}
                      </span>
                    ))}
                  </div>

                  {/* Progress bar */}
                  {task.progress > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <Progress value={task.progress} className="h-1.5 flex-1" />
                      <span className="text-[10px] text-muted-foreground font-medium">
                        {task.progress}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(task)}>
                      <Edit3 className="h-4 w-4 mr-2" /> Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleToggle(task.id)}>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      {task.status === "DONE" ? "Reabrir" : "Completar"}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => handleDelete(task.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog */}
      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editingTask}
        tags={tags}
      />
    </div>
  );
}
