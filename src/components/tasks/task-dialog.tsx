"use client";

import { useState, useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTaskSchema, type CreateTaskInput } from "@/lib/validations/task";
import { createTask, updateTask } from "@/actions/tasks";
import { addSubtask, toggleSubtask, deleteSubtask } from "@/actions/subtasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Loader2,
  Plus,
  Trash2,
  CalendarIcon,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { TaskWithRelations } from "@/types";
import type { Tag } from "@prisma/client";

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: TaskWithRelations | null;
  tags: Tag[];
}

interface LocalSubtask {
  id: string;
  title: string;
  completed: boolean;
  order: number;
}

export function TaskDialog({ open, onOpenChange, task, tags }: TaskDialogProps) {
  const [isPending, startTransition] = useTransition();
  const [date, setDate] = useState<Date | undefined>(
    task?.dueDate ? new Date(task.dueDate) : undefined
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    task?.taskTags?.map((tt) => tt.tag.id) ?? []
  );
  const [newSubtask, setNewSubtask] = useState("");
  // Local subtask state for optimistic updates
  const [localSubtasks, setLocalSubtasks] = useState<LocalSubtask[]>([]);
  const isEditing = !!task;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "BACKLOG",
      priority: task?.priority ?? "MEDIUM",
      estimatedPomodoros: task?.estimatedPomodoros ?? 1,
      notes: task?.notes ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: task?.title ?? "",
        description: task?.description ?? "",
        status: task?.status ?? "BACKLOG",
        priority: task?.priority ?? "MEDIUM",
        estimatedPomodoros: task?.estimatedPomodoros ?? 1,
        notes: task?.notes ?? "",
      });
      setDate(task?.dueDate ? new Date(task.dueDate) : undefined);
      setSelectedTagIds(task?.taskTags?.map((tt) => tt.tag.id) ?? []);
      setNewSubtask("");
      // Sync local subtasks from server data
      setLocalSubtasks(
        task?.subtasks?.map((s) => ({
          id: s.id,
          title: s.title,
          completed: s.completed,
          order: s.order,
        })) ?? []
      );
    }
  }, [open, task, reset]);

  const onSubmit = (data: CreateTaskInput) => {
    startTransition(async () => {
      if (isEditing) {
        await updateTask({
          id: task.id,
          ...data,
          dueDate: date ?? null,
          tagIds: selectedTagIds,
        });
      } else {
        await createTask({
          ...data,
          dueDate: date ?? null,
          tagIds: selectedTagIds,
        });
      }
      reset();
      setDate(undefined);
      setSelectedTagIds([]);
      setLocalSubtasks([]);
      onOpenChange(false);
    });
  };

  const handleAddSubtask = () => {
    if (!newSubtask.trim() || !task) return;
    const tempTitle = newSubtask.trim();
    // Optimistic: add locally with a temp id
    const tempId = `temp-${Date.now()}`;
    setLocalSubtasks((prev) => [
      ...prev,
      { id: tempId, title: tempTitle, completed: false, order: prev.length },
    ]);
    setNewSubtask("");

    startTransition(async () => {
      const result = await addSubtask(task.id, tempTitle);
      if (result.success && result.subtask) {
        // Replace temp with real subtask from server
        setLocalSubtasks((prev) =>
          prev.map((s) =>
            s.id === tempId
              ? {
                  id: result.subtask!.id,
                  title: result.subtask!.title,
                  completed: result.subtask!.completed,
                  order: result.subtask!.order,
                }
              : s
          )
        );
      }
    });
  };

  const handleToggleSubtask = (subtaskId: string) => {
    // Optimistic toggle
    setLocalSubtasks((prev) =>
      prev.map((s) =>
        s.id === subtaskId ? { ...s, completed: !s.completed } : s
      )
    );
    startTransition(async () => {
      await toggleSubtask(subtaskId);
    });
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    // Optimistic delete
    setLocalSubtasks((prev) => prev.filter((s) => s.id !== subtaskId));
    startTransition(async () => {
      await deleteSubtask(subtaskId);
    });
  };

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const completedCount = localSubtasks.filter((s) => s.completed).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Tarea" : "Nueva Tarea"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="task-title">Título *</Label>
            <Input
              id="task-title"
              placeholder="¿Qué necesitás hacer?"
              {...register("title")}
              className="h-11"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="task-description">Descripción</Label>
            <Textarea
              id="task-description"
              placeholder="Detalles de la tarea..."
              rows={3}
              {...register("description")}
            />
          </div>

          {/* Status + Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Estado</Label>
              <Select
                defaultValue={watch("status")}
                onValueChange={(v) => setValue("status", v as CreateTaskInput["status"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BACKLOG">Backlog</SelectItem>
                  <SelectItem value="TODO">Por Hacer</SelectItem>
                  <SelectItem value="IN_PROGRESS">En Progreso</SelectItem>
                  <SelectItem value="ON_HOLD">En Pausa</SelectItem>
                  <SelectItem value="DONE">Hecho</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Prioridad</Label>
              <Select
                defaultValue={watch("priority")}
                onValueChange={(v) => setValue("priority", v as CreateTaskInput["priority"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">🟢 Baja</SelectItem>
                  <SelectItem value="MEDIUM">🟡 Media</SelectItem>
                  <SelectItem value="HIGH">🔴 Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Due Date + Estimated Pomodoros */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Fecha Límite</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "d MMM yyyy", { locale: es }) : "Sin fecha"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-pomodoros">Pomodoros estimados</Label>
              <Input
                id="task-pomodoros"
                type="number"
                min={1}
                max={50}
                {...register("estimatedPomodoros", { valueAsNumber: true })}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Etiquetas</Label>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge
                  key={tag.id}
                  variant="outline"
                  className={cn(
                    "cursor-pointer transition-all",
                    selectedTagIds.includes(tag.id) &&
                      "ring-2 ring-offset-1"
                  )}
                  style={{
                    backgroundColor: selectedTagIds.includes(tag.id)
                      ? `${tag.color}20`
                      : undefined,
                    borderColor: tag.color,
                    color: selectedTagIds.includes(tag.id)
                      ? tag.color
                      : undefined,
                  }}
                  onClick={() => toggleTag(tag.id)}
                >
                  {tag.name}
                  {selectedTagIds.includes(tag.id) && (
                    <X className="ml-1 h-3 w-3" />
                  )}
                </Badge>
              ))}
              {tags.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No hay etiquetas creadas
                </p>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="task-notes">Notas</Label>
            <Textarea
              id="task-notes"
              placeholder="Notas adicionales..."
              rows={2}
              {...register("notes")}
            />
          </div>

          {/* Subtasks (only when editing) */}
          {isEditing && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Subtareas</Label>
                {localSubtasks.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {completedCount}/{localSubtasks.length} completadas
                  </span>
                )}
              </div>
              <div className="space-y-1.5">
                {localSubtasks.map((subtask) => (
                  <div
                    key={subtask.id}
                    className="flex items-center gap-2 group rounded-lg hover:bg-accent/30 px-1 py-0.5 transition-colors"
                  >
                    <Checkbox
                      checked={subtask.completed}
                      onCheckedChange={() => handleToggleSubtask(subtask.id)}
                      disabled={subtask.id.startsWith("temp-")}
                    />
                    <span
                      className={cn(
                        "text-sm flex-1",
                        subtask.completed && "line-through text-muted-foreground"
                      )}
                    >
                      {subtask.title}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleDeleteSubtask(subtask.id)}
                      disabled={subtask.id.startsWith("temp-")}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    placeholder="Agregar subtarea..."
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSubtask();
                      }
                    }}
                    className="h-8 text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={handleAddSubtask}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isEditing ? "Guardar" : "Crear Tarea"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
