import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";

export async function GET() {
  const user = await AuthService.getUserFromRequest();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      telegramId: user.telegramId,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      photoUrl: user.photoUrl,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
}
