/**
 * Telegram Bot API integration module.
 *
 * Sends messages via the Telegram Bot API using fetch.
 * All env vars are read server-side only — the token never reaches the client.
 *
 * Required env vars:
 *   TELEGRAM_BOT_TOKEN          – Bot token from @BotFather
 *   TELEGRAM_CHAT_ID            – Target chat/user ID
 *   TELEGRAM_NOTIFICATIONS_ENABLED – "true" to enable, anything else to disable
 */

const TELEGRAM_API = "https://api.telegram.org";

interface TelegramConfig {
  botToken: string;
  chatId: string;
  enabled: boolean;
}

function getConfig(): TelegramConfig | null {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const enabled = process.env.TELEGRAM_NOTIFICATIONS_ENABLED === "true";

  if (!enabled) {
    return null;
  }

  if (!botToken || !chatId) {
    console.warn(
      "[Telegram] Notificaciones habilitadas pero faltan TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID"
    );
    return null;
  }

  return { botToken, chatId, enabled };
}

/**
 * Send a message via Telegram Bot API.
 * - Returns `{ success: true }` if sent.
 * - Returns `{ success: false, error }` on failure — never throws.
 */
export async function sendTelegramMessage(
  message: string
): Promise<{ success: boolean; error?: string }> {
  const config = getConfig();

  if (!config) {
    return { success: false, error: "Telegram no configurado o deshabilitado" };
  }

  try {
    const url = `${TELEGRAM_API}/bot${config.botToken}/sendMessage`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: config.chatId,
        text: message,
        parse_mode: "HTML",
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error("[Telegram] Error de la API:", res.status, body);
      return {
        success: false,
        error: `Telegram API respondió ${res.status}`,
      };
    }

    return { success: true };
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Error desconocido";
    console.error("[Telegram] Error de red:", errorMessage);
    return { success: false, error: errorMessage };
  }
}

/**
 * Check if Telegram notifications are configured and enabled.
 */
export function isTelegramConfigured(): boolean {
  return getConfig() !== null;
}
