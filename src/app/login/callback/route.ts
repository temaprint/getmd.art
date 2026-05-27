import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthService } from "@/lib/auth";

function dashboardUrl(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  if (host) return `${proto}://${host}`;
  return process.env.DASHBOARD_URL || `https://getmd.art`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const base = dashboardUrl(request);

  if (!token) {
    return NextResponse.redirect(`${base}/login?error=no_token`);
  }

  const loginToken = await prisma.loginToken.findUnique({ where: { token } });

  if (!loginToken || loginToken.usedAt || loginToken.expiresAt < new Date()) {
    return NextResponse.redirect(`${base}/login?error=invalid_token`);
  }

  const user = await AuthService.upsertUser({
    telegramId: loginToken.telegramId,
    username: loginToken.username,
    firstName: loginToken.firstName,
    lastName: loginToken.lastName,
  });

  const { token: sessionToken, expiresAt } = await AuthService.createSession(
    user.id
  );
  await AuthService.setSessionCookie(sessionToken, expiresAt);

  await prisma.loginToken.update({
    where: { id: loginToken.id },
    data: { usedAt: new Date() },
  });

  return NextResponse.redirect(`${base}/dashboard`);
}
