"use client";

import { useState, useTransition } from "react";
import { updateSettings } from "@/actions/settings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Timer,
  Bell,
  Palette,
  Target,
  Save,
  Loader2,
  Send,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type { UserSettings } from "@/types";

interface SettingsPageProps {
  settings: UserSettings;
  telegramConfigured: boolean;
}

export function SettingsPageClient({ settings, telegramConfigured }: SettingsPageProps) {
  const [isPending, startTransition] = useTransition();
  const [telegramStatus, setTelegramStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [telegramError, setTelegramError] = useState<string | null>(null);
  const [form, setForm] = useState({
    focusDuration: settings.focusDuration,
    shortBreakDuration: settings.shortBreakDuration,
    longBreakDuration: settings.longBreakDuration,
    longBreakInterval: settings.longBreakInterval,
    dailyPomodoroGoal: settings.dailyPomodoroGoal,
    soundEnabled: settings.soundEnabled,
    notificationsEnabled: settings.notificationsEnabled,
    theme: settings.theme,
    productiveDayStart: settings.productiveDayStart,
  });

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateSettings(form);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Configuración guardada");
      }
    });
  };

  const handleTestTelegram = async () => {
    setTelegramStatus("loading");
    setTelegramError(null);
    try {
      const res = await fetch("/api/notifications/telegram/test", {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setTelegramStatus("success");
        toast.success("¡Notificación de prueba enviada a Telegram!");
      } else {
        setTelegramStatus("error");
        setTelegramError(data.error || "Error desconocido");
        toast.error(data.error || "Error al enviar notificación");
      }
    } catch {
      setTelegramStatus("error");
      setTelegramError("Error de conexión");
      toast.error("Error de conexión con el servidor");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Ajustes</h2>
        <p className="text-muted-foreground">Configurá tu experiencia de productividad</p>
      </div>

      {/* Timer Settings */}
      <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-red-500" />
            <CardTitle className="text-lg">Temporizador</CardTitle>
          </div>
          <CardDescription>Configurá la duración de tus sesiones</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="focusDuration">Enfoque (min)</Label>
              <Input
                id="focusDuration"
                type="number"
                min={1}
                max={120}
                value={form.focusDuration}
                onChange={(e) =>
                  setForm({ ...form, focusDuration: parseInt(e.target.value) || 25 })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shortBreak">Descanso corto (min)</Label>
              <Input
                id="shortBreak"
                type="number"
                min={1}
                max={60}
                value={form.shortBreakDuration}
                onChange={(e) =>
                  setForm({
                    ...form,
                    shortBreakDuration: parseInt(e.target.value) || 5,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="longBreak">Descanso largo (min)</Label>
              <Input
                id="longBreak"
                type="number"
                min={1}
                max={60}
                value={form.longBreakDuration}
                onChange={(e) =>
                  setForm({
                    ...form,
                    longBreakDuration: parseInt(e.target.value) || 15,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interval">Intervalo para largo</Label>
              <Input
                id="interval"
                type="number"
                min={1}
                max={10}
                value={form.longBreakInterval}
                onChange={(e) =>
                  setForm({
                    ...form,
                    longBreakInterval: parseInt(e.target.value) || 4,
                  })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Goal Settings */}
      <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-emerald-500" />
            <CardTitle className="text-lg">Objetivos</CardTitle>
          </div>
          <CardDescription>Definí tu meta diaria</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dailyGoal">Meta diaria de pomodoros</Label>
              <Input
                id="dailyGoal"
                type="number"
                min={1}
                max={20}
                value={form.dailyPomodoroGoal}
                onChange={(e) =>
                  setForm({
                    ...form,
                    dailyPomodoroGoal: parseInt(e.target.value) || 8,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dayStart">Inicio del día productivo</Label>
              <Input
                id="dayStart"
                type="time"
                value={form.productiveDayStart}
                onChange={(e) =>
                  setForm({ ...form, productiveDayStart: e.target.value })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-500" />
            <CardTitle className="text-lg">Notificaciones</CardTitle>
          </div>
          <CardDescription>Controlá alertas y sonidos</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Sonidos</Label>
              <p className="text-sm text-muted-foreground">
                Sonido al terminar sesiones
              </p>
            </div>
            <Switch
              checked={form.soundEnabled}
              onCheckedChange={(v) => setForm({ ...form, soundEnabled: v })}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Notificaciones del navegador</Label>
              <p className="text-sm text-muted-foreground">
                Alertas cuando termina un pomodoro
              </p>
            </div>
            <Switch
              checked={form.notificationsEnabled}
              onCheckedChange={(v) =>
                setForm({ ...form, notificationsEnabled: v })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Telegram */}
      <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Send className="h-5 w-5 text-sky-500" />
            <CardTitle className="text-lg">Telegram</CardTitle>
            {telegramConfigured ? (
              <Badge variant="outline" className="ml-auto text-[10px] border-emerald-500/30 text-emerald-500 bg-emerald-500/10">
                Configurado
              </Badge>
            ) : (
              <Badge variant="outline" className="ml-auto text-[10px] border-amber-500/30 text-amber-500 bg-amber-500/10">
                No configurado
              </Badge>
            )}
          </div>
          <CardDescription>
            Recibí notificaciones en Telegram cuando completes un pomodoro
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!telegramConfigured ? (
            <div className="rounded-xl bg-muted/50 p-4 space-y-2">
              <p className="text-sm text-muted-foreground">
                Para activar notificaciones de Telegram:
              </p>
              <ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
                <li>Creá un bot con <span className="font-mono text-foreground">@BotFather</span> en Telegram</li>
                <li>Obtenete tu Chat ID enviando un mensaje a <span className="font-mono text-foreground">@userinfobot</span></li>
                <li>Agregá estas variables a tu archivo <span className="font-mono text-foreground">.env</span>:</li>
              </ol>
              <pre className="text-xs font-mono bg-background rounded-lg p-3 mt-2 overflow-x-auto">
{`TELEGRAM_BOT_TOKEN=tu_token_aquí
TELEGRAM_CHAT_ID=tu_chat_id
TELEGRAM_NOTIFICATIONS_ENABLED=true`}
              </pre>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <Label>Enviar prueba</Label>
                <p className="text-sm text-muted-foreground">
                  Verificá que la integración funcione correctamente
                </p>
              </div>
              <div className="flex items-center gap-2">
                {telegramStatus === "success" && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 animate-in fade-in" />
                )}
                {telegramStatus === "error" && (
                  <XCircle className="h-4 w-4 text-destructive animate-in fade-in" />
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTestTelegram}
                  disabled={telegramStatus === "loading"}
                  className="gap-2"
                >
                  {telegramStatus === "loading" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Enviar prueba
                </Button>
              </div>
            </div>
          )}
          {telegramError && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
              {telegramError}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card className="border-border/40 bg-card/60 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-purple-500" />
            <CardTitle className="text-lg">Apariencia</CardTitle>
          </div>
          <CardDescription>Personalizá el aspecto de la app</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Tema</Label>
            <Select
              value={form.theme}
              onValueChange={(v) => setForm({ ...form, theme: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">☀️ Claro</SelectItem>
                <SelectItem value="dark">🌙 Oscuro</SelectItem>
                <SelectItem value="system">💻 Sistema</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Save button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={isPending}
          className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white shadow-lg shadow-red-500/25"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Guardar Cambios
        </Button>
      </div>
    </div>
  );
}
