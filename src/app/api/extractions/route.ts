import { NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await AuthService.getUserFromRequest();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const extractions = await prisma.extraction.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      url: true,
      title: true,
      favicon: true,
      slug: true,
      visibility: true,
      views: true,
      createdAt: true,
    },
  });

  const counts = await prisma.extraction.findMany({
    where: { userId: user.id, previewHtml: { not: null } },
    select: { id: true },
  });
  const hasPreviewSet = new Set(counts.map((e) => e.id));

  const mapped = extractions.map((e) => ({
    ...e,
    hasPreview: hasPreviewSet.has(e.id),
  }));

  return NextResponse.json({ extractions: mapped });
}
