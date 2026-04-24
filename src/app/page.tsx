import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Timer, ListTodo, BarChart3, Columns3, CheckCircle2, Zap } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inpodoro — Productividad con Pomodoro, Tareas y Kanban",
  description:
    "Organizá tu trabajo con el método Pomodoro, gestión de tareas y tablero Kanban. Medí tu productividad y alcanzá tus metas.",
};

const features = [
  {
    icon: Timer,
    title: "Temporizador Pomodoro",
    description: "Sesiones de enfoque configurables con descansos automáticos",
    color: "text-red-500",
    bg: "bg-red-500/10",
  },
  {
    icon: ListTodo,
    title: "Gestión de Tareas",
    description: "Crea, organiza y priorizá tus tareas con subtareas y etiquetas",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: Columns3,
    title: "Tablero Kanban",
    description: "Visualizá el flujo de trabajo con drag & drop entre columnas",
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
  {
    icon: BarChart3,
    title: "Analíticas",
    description: "Métricas detalladas de productividad y seguimiento de progreso",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
  {
    icon: CheckCircle2,
    title: "Seguimiento de Progreso",
    description: "Porcentaje de avance automático basado en subtareas y pomodoros",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    icon: Zap,
    title: "Productividad Real",
    description: "Racha diaria, metas configurables y recomendaciones inteligentes",
    color: "text-orange-500",
    bg: "bg-orange-500/10",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between h-16 px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-orange-500 shadow-lg shadow-red-500/20">
              <span className="text-lg">🍅</span>
            </div>
            <span className="font-bold text-xl tracking-tight">Inpodoro</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Iniciar Sesión</Button>
            </Link>
            <Link href="/register">
              <Button className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white shadow-lg shadow-red-500/25">
                Empezar Gratis
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-red-500/8 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-[500px] h-[500px] bg-orange-500/8 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center px-4 py-24 lg:py-32">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/50 px-4 py-1.5 text-sm text-muted-foreground mb-6">
            <span className="text-red-500">🍅</span>
            Productividad basada en el método Pomodoro
          </div>

          <h1 className="text-4xl lg:text-6xl font-bold tracking-tight leading-tight mb-6">
            Enfocate en lo que importa.
            <br />
            <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
              Completá más tareas.
            </span>
          </h1>

          <p className="text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Combiná el poder del método Pomodoro con gestión de tareas y tablero
            Kanban. Medí tu productividad real y alcanzá tus metas diarias.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button
                size="lg"
                className="h-12 px-8 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white shadow-xl shadow-red-500/25 text-base"
              >
                Empezar Gratis →
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                Ya tengo cuenta
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight mb-3">
            Todo lo que necesitás
          </h2>
          <p className="text-muted-foreground text-lg">
            Herramientas profesionales para maximizar tu productividad
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl border border-border/40 bg-card/40 hover:bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            >
              <div
                className={`inline-flex p-3 rounded-xl ${feature.bg} mb-4 group-hover:scale-110 transition-transform`}
              >
                <feature.icon className={`h-6 w-6 ${feature.color}`} />
              </div>
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="p-12 rounded-3xl bg-gradient-to-br from-red-500/10 via-orange-500/5 to-background border border-border/40">
          <h2 className="text-3xl font-bold mb-4">
            ¿Listo para ser más productivo?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Empezá gratis y descubrí cuánto más podés lograr con el método
            Pomodoro bien aplicado.
          </p>
          <Link href="/register">
            <Button
              size="lg"
              className="h-12 px-8 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white shadow-xl shadow-red-500/25 text-base"
            >
              Crear mi cuenta →
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🍅</span>
            <span className="font-semibold">Inpodoro</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Hecho con foco y disciplina
          </p>
        </div>
      </footer>
    </div>
  );
}
