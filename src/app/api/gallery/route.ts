import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") || "24"), 100);
  const offset = parseInt(searchParams.get("offset") || "0");

  const extractions = await prisma.extraction.findMany({
    where: { visibility: "public" },
    select: {
      id: true,
      slug: true,
      title: true,
      favicon: true,
      url: true,
      views: true,
      createdAt: true,
      user: {
        select: { username: true, firstName: true },
      },
    },
    orderBy: [{ createdAt: "desc" }],
    take: limit,
    skip: offset,
  });

  const total = await prisma.extraction.count({
    where: { visibility: "public" },
  });

  return NextResponse.json({ extractions, total });
}
