"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

export default function LoginPage() {
  const [botUsername, setBotUsername] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err === "invalid_auth") setError("Invalid authentication data");
    else if (err === "invalid_token") setError("Login token expired or already used");
    else if (err === "no_token") setError("Missing login token");

    fetch("/api/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.user) window.location.href = "/dashboard";
        setBotUsername(process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "");
      });
  }, []);

  return (
    <>
      <div className="grain pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-[300px] -top-[200px] h-[700px] w-[700px] rounded-full bg-brand-400/8 blur-[120px] animate-float" />
        <div className="absolute -bottom-[200px] -right-[200px] h-[600px] w-[600px] rounded-full bg-accent-pink/8 blur-[120px] animate-float" style={{ animationDelay: "2s" }} />
      </div>

      <main className="flex min-h-screen flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm space-y-8 text-center">
          {/* Logo */}
          <div className="flex flex-col items-center gap-4">
            <img src="/getmd.svg" alt="getmd.art" className="h-16 w-16 drop-shadow-xl" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                getmd<span className="gradient-text-brand">.art</span>
              </h1>
              <p className="mt-1 text-sm text-text-secondary">
                Sign in to save your extractions
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-accent-red/20 bg-accent-red/5 px-4 py-3 text-sm text-accent-red">
              {error}
            </div>
          )}

          {/* Telegram Login Widget */}
          {botUsername && (
            <div className="flex flex-col items-center gap-6">
              <div id="telegram-login-widget" />
              <Script
                src="https://telegram.org/js/telegram-widget.js?22"
                onLoad={() => {
                  // @ts-expect-error Telegram widget
                  window.Telegram?.Login?.auth(
                    { bot_id: botUsername, request_access: true },
                    () => {}
                  );
                }}
              />
            </div>
          )}

          {/* Fallback: manual link */}
          <div className="space-y-3">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-3 text-text-tertiary">or</span>
              </div>
            </div>

            <p className="text-sm text-text-secondary">
              Open our Telegram bot and press <strong>Start</strong>
            </p>
            <a
              href={`https://t.me/${botUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2AABEE] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-[#229ED9] hover:scale-105 active:scale-95"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
              </svg>
              Open in Telegram
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
