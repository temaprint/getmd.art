import { cookies } from "next/headers";
import { createHmac, randomBytes } from "crypto";
import { prisma } from "./prisma";

const SESSION_COOKIE = "session_token";
const SESSION_EXPIRY_DAYS = 30;

export class AuthService {
  static verifyTelegramAuth(searchParams: URLSearchParams, botToken: string): boolean {
    const hash = searchParams.get("hash");
    if (!hash) return false;

    const data: Record<string, string> = {};
    for (const [key, value] of searchParams.entries()) {
      if (key !== "hash") data[key] = value;
    }

    const secretKey = createHmac("sha256", "WebAppData")
      .update(botToken)
      .digest();
    const checkString = Object.keys(data)
      .sort()
      .map((k) => `${k}=${data[k]}`)
      .join("\n");
    const computed = createHmac("sha256", secretKey)
      .update(checkString)
      .digest("hex");

    return computed === hash;
  }

  static async upsertUser(data: {
    telegramId: string;
    username?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    photoUrl?: string | null;
  }) {
    return prisma.user.upsert({
      where: { telegramId: data.telegramId },
      update: {
        username: data.username ?? undefined,
        firstName: data.firstName ?? undefined,
        lastName: data.lastName ?? undefined,
        photoUrl: data.photoUrl ?? undefined,
      },
      create: {
        telegramId: data.telegramId,
        username: data.username ?? undefined,
        firstName: data.firstName ?? undefined,
        lastName: data.lastName ?? undefined,
        photoUrl: data.photoUrl ?? undefined,
      },
    });
  }

  static async createSession(userId: string) {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + SESSION_EXPIRY_DAYS);

    await prisma.session.create({
      data: { userId, token, expiresAt },
    });

    return { token, expiresAt };
  }

  static async setSessionCookie(token: string, expiresAt: Date) {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      expires: expiresAt,
      path: "/",
    });
  }

  static async getUserFromRequest() {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } });
      }
      return null;
    }

    return session.user;
  }

  static async logout() {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (token) {
      await prisma.session.deleteMany({ where: { token } });
    }
    cookieStore.delete(SESSION_COOKIE);
  }
}
