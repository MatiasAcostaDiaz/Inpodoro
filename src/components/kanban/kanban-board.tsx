"use client";

import { useState, useTransition } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Clock, Timer, GripVertical, ChevronDown, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { moveTask } from "@/actions/kanban";
import { toggleSubtask } from "@/actions/subtasks";
import type { TaskStatus } from "@prisma/client";

interface KanbanSubtask {
  id: string;
  title: string;
  completed: boolean;
}

interface KanbanTask {
  id: string;
  title: string;
  status: TaskStatus;
  priority: "LOW" | "MEDIUM" | "HIGH";
  progress: number;
  dueDate: Date | null;
  estimatedPomodoros: number;
  completedPomodoros: number;
  kanbanOrder: number;
  subtasks: KanbanSubtask[];
  taskTags: { tag: { id: string; name: string; color: string } }[];
}

interface KanbanBoardProps {
  tasks: KanbanTask[];
}

const columns: { id: TaskStatus; title: string; color: string }[] = [
  { id: "BACKLOG", title: "Backlog", color: "text-zinc-500" },
  { id: "TODO", title: "Por Hacer", color: "text-blue-500" },
  { id: "IN_PROGRESS", title: "En Progreso", color: "text-amber-500" },
  { id: "ON_HOLD", title: "En Pausa", color: "text-purple-500" },
  { id: "DONE", title: "Hecho", color: "text-emerald-500" },
];

const priorityColors = {
  LOW: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  MEDIUM: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  HIGH: "bg-red-500/10 text-red-500 border-red-500/20",
};

// ─── Subtask Checklist ───────────────────────────────────

function SubtaskChecklist({
  subtasks,
  onToggle,
}: {
  subtasks: KanbanSubtask[];
  onToggle: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const completedCount = subtasks.filter((s) => s.completed).length;

  if (subtasks.length === 0) return null;

  return (
    <div className="pl-6 space-y-1">
      {/* Toggle header */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setExpanded(!expanded);
        }}
        className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors w-full"
      >
        {expanded ? (
          <ChevronDown className="h-3 w-3" />
        ) : (
          <ChevronRight className="h-3 w-3" />
        )}
        <span>
          ✓ {completedCount}/{subtasks.length} subtareas
        </span>
        {/* Mini progress bar */}
        <div className="flex-1 h-1 bg-muted rounded-full ml-1 max-w-[60px]">
          <div
            className="h-1 rounded-full bg-emerald-500 transition-all duration-300"
            style={{
              width: `${Math.round((completedCount / subtasks.length) * 100)}%`,
            }}
          />
        </div>
      </button>

      {/* Expanded subtask list */}
      {expanded && (
        <div className="space-y-0.5 pt-0.5">
          {subtasks.map((subtask) => (
            <div
              key={subtask.id}
              className="flex items-center gap-1.5 group"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Checkbox
                checked={subtask.completed}
                onCheckedChange={() => onToggle(subtask.id)}
                className="h-3 w-3 rounded-[3px]"
              />
              <span
                className={cn(
                  "text-[10px] leading-tight flex-1",
                  subtask.completed && "line-through text-muted-foreground"
                )}
              >
                {subtask.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Kanban Card ─────────────────────────────────────────

function KanbanCard({
  task,
  isDragging,
  onToggleSubtask,
}: {
  task: KanbanTask;
  isDragging?: boolean;
  onToggleSubtask?: (subtaskId: string) => void;
}) {
  return (
    <Card
      className={cn(
        "p-3 border-border/40 bg-card/80 hover:bg-card transition-all duration-200 cursor-grab active:cursor-grabbing",
        isDragging && "opacity-80 shadow-xl rotate-2 scale-105",
        task.status === "DONE" && "opacity-60"
      )}
    >
      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <GripVertical className="h-4 w-4 mt-0.5 text-muted-foreground/40 shrink-0" />
          <h4 className={cn("text-sm font-medium flex-1", task.status === "DONE" && "line-through")}>
            {task.title}
          </h4>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap pl-6">
          <Badge
            variant="outline"
            className={cn("text-[10px] px-1.5 py-0", priorityColors[task.priority])}
          >
            {task.priority === "HIGH" ? "Alta" : task.priority === "MEDIUM" ? "Media" : "Baja"}
          </Badge>

          {task.dueDate && (
            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
              <Clock className="h-2.5 w-2.5" />
              {format(new Date(task.dueDate), "d MMM", { locale: es })}
            </span>
          )}

          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
            <Timer className="h-2.5 w-2.5" />
            {task.completedPomodoros}/{task.estimatedPomodoros}
          </span>
        </div>

        {task.taskTags.length > 0 && (
          <div className="flex gap-1 flex-wrap pl-6">
            {task.taskTags.slice(0, 3).map(({ tag }) => (
              <span
                key={tag.id}
                className="text-[9px] px-1 py-0.5 rounded font-medium"
                style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

        {/* Subtask checklist */}
        {task.subtasks.length > 0 && onToggleSubtask && (
          <SubtaskChecklist
            subtasks={task.subtasks}
            onToggle={onToggleSubtask}
          />
        )}

        {task.progress > 0 && (
          <div className="flex items-center gap-2 pl-6">
            <Progress value={task.progress} className="h-1 flex-1" />
            <span className="text-[10px] text-muted-foreground">{task.progress}%</span>
          </div>
        )}
      </div>
    </Card>
  );
}

// ─── Sortable Wrapper ────────────────────────────────────

function SortableCard({
  task,
  onToggleSubtask,
}: {
  task: KanbanTask;
  onToggleSubtask: (subtaskId: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <KanbanCard task={task} onToggleSubtask={onToggleSubtask} />
    </div>
  );
}

// ─── Column ──────────────────────────────────────────────

function KanbanColumn({
  column,
  tasks,
  onToggleSubtask,
}: {
  column: (typeof columns)[0];
  tasks: KanbanTask[];
  onToggleSubtask: (subtaskId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className="flex flex-col min-w-[280px] w-[280px] lg:flex-1 lg:min-w-0">
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className={cn("h-2 w-2 rounded-full", column.color.replace("text-", "bg-"))} />
        <h3 className={cn("text-sm font-semibold", column.color)}>
          {column.title}
        </h3>
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-auto">
          {tasks.length}
        </Badge>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 rounded-xl p-2 space-y-2 min-h-[200px] transition-colors duration-200",
          isOver ? "bg-accent/50 ring-2 ring-primary/20" : "bg-muted/30"
        )}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <SortableCard
              key={task.id}
              task={task}
              onToggleSubtask={onToggleSubtask}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex items-center justify-center h-20 text-xs text-muted-foreground">
            Arrastrá tareas aquí
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Board ───────────────────────────────────────────────

export function KanbanBoard({ tasks: initialTasks }: KanbanBoardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const [isPending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const getColumnTasks = (status: TaskStatus) =>
    tasks.filter((t) => t.status === status).sort((a, b) => a.kanbanOrder - b.kanbanOrder);

  const handleToggleSubtask = (subtaskId: string) => {
    // Optimistic update
    setTasks((prev) =>
      prev.map((task) => ({
        ...task,
        subtasks: task.subtasks.map((s) =>
          s.id === subtaskId ? { ...s, completed: !s.completed } : s
        ),
      }))
    );
    startTransition(async () => {
      await toggleSubtask(subtaskId);
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTaskData = tasks.find((t) => t.id === activeId);
    if (!activeTaskData) return;

    // Check if over a column directly
    const isOverColumn = columns.some((c) => c.id === overId);
    if (isOverColumn) {
      const newStatus = overId as TaskStatus;
      if (activeTaskData.status !== newStatus) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === activeId ? { ...t, status: newStatus } : t
          )
        );
      }
      return;
    }

    // Over another task
    const overTask = tasks.find((t) => t.id === overId);
    if (overTask && activeTaskData.status !== overTask.status) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === activeId ? { ...t, status: overTask.status } : t
        )
      );
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);

    const { active } = event;
    const activeId = active.id as string;
    const movedTask = tasks.find((t) => t.id === activeId);
    if (!movedTask) return;

    // Calculate new order
    const columnTasks = getColumnTasks(movedTask.status);
    const newOrder = columnTasks.findIndex((t) => t.id === activeId);

    startTransition(async () => {
      await moveTask(activeId, movedTask.status, newOrder);
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            tasks={getColumnTasks(column.id)}
            onToggleSubtask={handleToggleSubtask}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <KanbanCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}
