import TelegramBot from "node-telegram-bot-api";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const DASHBOARD_INTERNAL = process.env.DASHBOARD_INTERNAL || "http://app:3005";
const DASHBOARD_PUBLIC = process.env.DASHBOARD_PUBLIC || "https://getmd.art";
const BOT_API_SECRET = process.env.BOT_API_SECRET;

if (!BOT_TOKEN) {
  console.error("TELEGRAM_BOT_TOKEN is required");
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;

  try {
    const res = await fetch(`${DASHBOARD_INTERNAL}/api/auth/bot-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: BOT_API_SECRET,
        telegramId: String(msg.from.id),
        username: msg.from.username,
        firstName: msg.from.first_name,
        lastName: msg.from.last_name,
      }),
    });

    if (!res.ok) {
      throw new Error(`Bot login API returned ${res.status}`);
    }

    const { loginToken } = await res.json();
    const loginUrl = `${DASHBOARD_PUBLIC}/login/callback?token=${loginToken}`;

    await bot.sendMessage(chatId, "Welcome to getmd.art! Click below to sign in:", {
      reply_markup: {
        inline_keyboard: [
          [{ text: "Open Dashboard", url: loginUrl }],
        ],
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    await bot.sendMessage(chatId, "Sorry, something went wrong. Please try again later.");
  }
});

bot.on("polling_error", (err) => {
  console.error("Polling error:", err.message);
});

console.log("Bot started");
