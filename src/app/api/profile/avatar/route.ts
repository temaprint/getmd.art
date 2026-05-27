import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";
import { uploadAvatar } from "@/lib/minio";
import { prisma } from "@/lib/prisma";
import sharp from "sharp";

export async function POST(request: NextRequest) {
  const user = await AuthService.getUserFromRequest();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("avatar") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const resized = await sharp(buffer)
    .resize(256, 256, { fit: "cover" })
    .webp({ quality: 85 })
    .toBuffer();

  const key = await uploadAvatar(user.id, resized, "webp");
  const photoUrl = `/api/storage/${key}`;

  await prisma.user.update({
    where: { id: user.id },
    data: { photoUrl },
  });

  return NextResponse.json({ photoUrl });
}
