import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const botSecret = process.env.BOT_API_SECRET;
  if (!botSecret) {
    return NextResponse.json({ error: "Bot API not configured" }, { status: 500 });
  }

  const body = await request.json();
  const { secret, telegramId, username, firstName, lastName } = body;

  if (secret !== botSecret || !telegramId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = `llt_${randomBytes(24).toString("hex")}`;
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 5);

  await prisma.loginToken.create({
    data: {
      token,
      telegramId: String(telegramId),
      username: username || null,
      firstName: firstName || null,
      lastName: lastName || null,
      expiresAt,
    },
  });

  return NextResponse.json({ loginToken: token });
}
