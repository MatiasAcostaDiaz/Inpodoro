import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sendTelegramMessage, isTelegramConfigured } from "@/lib/telegram";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: "No autenticado" },
      { status: 401 }
    );
  }

  if (!isTelegramConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Telegram no está configurado. Revisá TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID y TELEGRAM_NOTIFICATIONS_ENABLED en tu .env",
      },
      { status: 400 }
    );
  }

  const result = await sendTelegramMessage(
    "🧪 <b>Inpodoro — Test de notificación</b>\n\n✅ ¡La integración con Telegram funciona correctamente!\n\nVas a recibir notificaciones cuando completes tus pomodoros. 🍅"
  );

  if (!result.success) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true });
}
