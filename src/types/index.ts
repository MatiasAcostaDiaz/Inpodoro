import type {
  User,
  Task,
  Subtask,
  Tag,
  PomodoroSession,
  UserSettings,
} from "@prisma/client";

// Re-export Prisma types
export type { User, Task, Subtask, Tag, PomodoroSession, UserSettings };

// Extended types for frontend use
export type TaskWithRelations = Task & {
  subtasks: Subtask[];
  taskTags: { tag: Tag }[];
  pomodoroSessions: PomodoroSession[];
};

export type TaskWithTags = Task & {
  taskTags: { tag: Tag }[];
};

// Dashboard stats
export interface DashboardStats {
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  todayPomodoros: number;
  todayFocusMinutes: number;
  dailyGoal: number;
  weeklyStreak: number;
  overallProgress: number;
}

export interface ProductivityDay {
  date: string;
  pomodoros: number;
  focusMinutes: number;
  tasksCompleted: number;
}

// Timer state
export type TimerState = "idle" | "running" | "paused";
export type SessionTypeValue = "FOCUS" | "SHORT_BREAK" | "LONG_BREAK";

export interface TimerConfig {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number;
}

// Kanban
export interface KanbanColumn {
  id: string;
  title: string;
  status: Task["status"];
  tasks: TaskWithTags[];
}

// Analytics
export interface AnalyticsData {
  pomodorosByDay: { date: string; count: number }[];
  focusHoursByWeek: { week: string; hours: number }[];
  tasksByPriority: { priority: string; count: number }[];
  completionRate: number;
  avgPomodorosPerTask: number;
  totalFocusHours: number;
  tasksCompletedThisWeek: number;
}
