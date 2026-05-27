import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";

function dashboardUrl(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  if (host) return `${proto}://${host}`;
  return process.env.DASHBOARD_URL || `https://getmd.art`;
}

export async function GET(request: NextRequest) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    return NextResponse.json({ error: "Bot not configured" }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);

  if (!AuthService.verifyTelegramAuth(searchParams, botToken)) {
    return NextResponse.redirect(
      `${dashboardUrl(request)}/login?error=invalid_auth`
    );
  }

  const user = await AuthService.upsertUser({
    telegramId: searchParams.get("id")!,
    firstName: searchParams.get("first_name"),
    lastName: searchParams.get("last_name"),
    username: searchParams.get("username"),
    photoUrl: searchParams.get("photo_url"),
  });

  const { token, expiresAt } = await AuthService.createSession(user.id);
  await AuthService.setSessionCookie(token, expiresAt);

  return NextResponse.redirect(`${dashboardUrl(request)}/dashboard`);
}
