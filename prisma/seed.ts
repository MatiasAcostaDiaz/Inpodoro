import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { subDays, subHours, startOfDay } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  console.log("🍅 Seeding Inpodoro database...\n");

  // Clean existing data
  await prisma.pomodoroSession.deleteMany();
  await prisma.taskTag.deleteMany();
  await prisma.subtask.deleteMany();
  await prisma.task.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.userSettings.deleteMany();
  await prisma.user.deleteMany();

  // Create demo user
  const hashedPassword = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@inpodoro.app",
      password: hashedPassword,
      settings: {
        create: {
          focusDuration: 25,
          shortBreakDuration: 5,
          longBreakDuration: 15,
          longBreakInterval: 4,
          dailyPomodoroGoal: 8,
          soundEnabled: true,
          notificationsEnabled: true,
          theme: "system",
          productiveDayStart: "09:00",
        },
      },
    },
  });

  console.log(`✅ Created user: ${user.email} (password: demo1234)`);

  // Create tags
  const tags = await Promise.all([
    prisma.tag.create({
      data: { name: "Frontend", color: "#3b82f6", userId: user.id },
    }),
    prisma.tag.create({
      data: { name: "Backend", color: "#10b981", userId: user.id },
    }),
    prisma.tag.create({
      data: { name: "Design", color: "#8b5cf6", userId: user.id },
    }),
    prisma.tag.create({
      data: { name: "Bug", color: "#ef4444", userId: user.id },
    }),
    prisma.tag.create({
      data: { name: "Feature", color: "#f59e0b", userId: user.id },
    }),
    prisma.tag.create({
      data: { name: "Docs", color: "#6366f1", userId: user.id },
    }),
  ]);

  console.log(`✅ Created ${tags.length} tags`);

  // Create tasks
  const now = new Date();

  const tasks = await Promise.all([
    // DONE tasks
    prisma.task.create({
      data: {
        title: "Configurar proyecto Next.js",
        description: "Inicializar el proyecto con TypeScript, Tailwind y shadcn/ui",
        status: "DONE",
        priority: "HIGH",
        progress: 100,
        estimatedPomodoros: 3,
        completedPomodoros: 3,
        totalFocusedMinutes: 75,
        kanbanOrder: 0,
        completedAt: subDays(now, 3),
        userId: user.id,
        taskTags: { create: [{ tagId: tags[0].id }, { tagId: tags[4].id }] },
        subtasks: {
          create: [
            { title: "Instalar dependencias", completed: true, order: 0 },
            { title: "Configurar Tailwind", completed: true, order: 1 },
            { title: "Agregar shadcn/ui", completed: true, order: 2 },
          ],
        },
      },
    }),
    prisma.task.create({
      data: {
        title: "Diseñar esquema de base de datos",
        description: "Crear modelos Prisma para User, Task, PomodoroSession, etc.",
        status: "DONE",
        priority: "HIGH",
        progress: 100,
        estimatedPomodoros: 2,
        completedPomodoros: 2,
        totalFocusedMinutes: 50,
        kanbanOrder: 1,
        completedAt: subDays(now, 2),
        userId: user.id,
        taskTags: { create: [{ tagId: tags[1].id }] },
      },
    }),

    // IN_PROGRESS tasks
    prisma.task.create({
      data: {
        title: "Implementar autenticación",
        description: "Login y registro con NextAuth credentials provider",
        status: "IN_PROGRESS",
        priority: "HIGH",
        progress: 60,
        dueDate: subDays(now, -2),
        estimatedPomodoros: 5,
        completedPomodoros: 3,
        totalFocusedMinutes: 75,
        kanbanOrder: 0,
        userId: user.id,
        taskTags: { create: [{ tagId: tags[0].id }, { tagId: tags[1].id }] },
        subtasks: {
          create: [
            { title: "Configurar NextAuth", completed: true, order: 0 },
            { title: "Crear formulario login", completed: true, order: 1 },
            { title: "Crear formulario registro", completed: true, order: 2 },
            { title: "Proteger rutas", completed: false, order: 3 },
            { title: "Testing", completed: false, order: 4 },
          ],
        },
      },
    }),
    prisma.task.create({
      data: {
        title: "Crear componentes del dashboard",
        description: "Stats cards, gráficos de productividad, tareas recientes",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        progress: 40,
        dueDate: subDays(now, -5),
        estimatedPomodoros: 6,
        completedPomodoros: 2,
        totalFocusedMinutes: 50,
        kanbanOrder: 1,
        userId: user.id,
        taskTags: { create: [{ tagId: tags[0].id }, { tagId: tags[2].id }] },
        subtasks: {
          create: [
            { title: "Stats cards", completed: true, order: 0 },
            { title: "Gráfico de productividad", completed: true, order: 1 },
            { title: "Tareas recientes", completed: false, order: 2 },
            { title: "Racha semanal", completed: false, order: 3 },
          ],
        },
      },
    }),

    // TODO tasks
    prisma.task.create({
      data: {
        title: "Implementar temporizador Pomodoro",
        description: "Timer circular SVG con inicio, pausa, reset y ciclos automáticos",
        status: "TODO",
        priority: "HIGH",
        progress: 0,
        dueDate: subDays(now, -7),
        estimatedPomodoros: 8,
        completedPomodoros: 0,
        kanbanOrder: 0,
        userId: user.id,
        taskTags: { create: [{ tagId: tags[0].id }, { tagId: tags[4].id }] },
      },
    }),
    prisma.task.create({
      data: {
        title: "Tablero Kanban con drag & drop",
        description: "Implementar drag and drop con @dnd-kit para mover tareas",
        status: "TODO",
        priority: "HIGH",
        progress: 0,
        dueDate: subDays(now, -10),
        estimatedPomodoros: 6,
        completedPomodoros: 0,
        kanbanOrder: 1,
        userId: user.id,
        taskTags: { create: [{ tagId: tags[0].id }] },
      },
    }),

    // BACKLOG tasks
    prisma.task.create({
      data: {
        title: "Agregar notificaciones push",
        description: "Notificaciones del navegador cuando termina un pomodoro",
        status: "BACKLOG",
        priority: "LOW",
        progress: 0,
        estimatedPomodoros: 3,
        kanbanOrder: 0,
        userId: user.id,
        taskTags: { create: [{ tagId: tags[4].id }] },
      },
    }),
    prisma.task.create({
      data: {
        title: "Optimizar queries de analytics",
        description: "Mejorar performance de las consultas agregadas",
        status: "BACKLOG",
        priority: "MEDIUM",
        progress: 0,
        estimatedPomodoros: 4,
        kanbanOrder: 1,
        userId: user.id,
        taskTags: { create: [{ tagId: tags[1].id }] },
      },
    }),
    prisma.task.create({
      data: {
        title: "Documentar API",
        description: "Crear documentación de todos los server actions",
        status: "BACKLOG",
        priority: "LOW",
        progress: 0,
        estimatedPomodoros: 2,
        kanbanOrder: 2,
        userId: user.id,
        taskTags: { create: [{ tagId: tags[5].id }] },
      },
    }),
    prisma.task.create({
      data: {
        title: "Fix: Sidebar no se colapsa en Safari",
        description: "Bug reportado en Safari 17",
        status: "ON_HOLD",
        priority: "MEDIUM",
        progress: 20,
        estimatedPomodoros: 2,
        completedPomodoros: 1,
        totalFocusedMinutes: 25,
        kanbanOrder: 0,
        userId: user.id,
        taskTags: { create: [{ tagId: tags[3].id }, { tagId: tags[0].id }] },
      },
    }),
  ]);

  console.log(`✅ Created ${tasks.length} tasks`);

  // Create pomodoro sessions for the last 7 days
  const sessionsData = [];

  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const day = subDays(now, dayOffset);
    const dayStart = startOfDay(day);

    // Random 2-8 pomodoros per day
    const pomodoroCount = Math.floor(Math.random() * 7) + 2;

    for (let p = 0; p < pomodoroCount; p++) {
      const startHour = 9 + Math.floor(Math.random() * 8); // 9am to 5pm
      const startedAt = new Date(dayStart);
      startedAt.setHours(startHour, Math.floor(Math.random() * 60));

      sessionsData.push({
        type: "FOCUS" as const,
        duration: 25,
        startedAt,
        endedAt: new Date(startedAt.getTime() + 25 * 60 * 1000),
        completed: true,
        taskId: tasks[Math.floor(Math.random() * 4)].id, // Random from first 4 tasks
        userId: user.id,
      });

      // Add a break after each focus
      if (p < pomodoroCount - 1) {
        const breakStart = new Date(startedAt.getTime() + 26 * 60 * 1000);
        const isLongBreak = (p + 1) % 4 === 0;
        sessionsData.push({
          type: isLongBreak ? ("LONG_BREAK" as const) : ("SHORT_BREAK" as const),
          duration: isLongBreak ? 15 : 5,
          startedAt: breakStart,
          endedAt: new Date(
            breakStart.getTime() + (isLongBreak ? 15 : 5) * 60 * 1000
          ),
          completed: true,
          taskId: null,
          userId: user.id,
        });
      }
    }
  }

  await prisma.pomodoroSession.createMany({ data: sessionsData });

  console.log(`✅ Created ${sessionsData.length} pomodoro sessions`);

  console.log("\n🍅 Seeding complete!");
  console.log("   Login: demo@inpodoro.app / demo1234\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
