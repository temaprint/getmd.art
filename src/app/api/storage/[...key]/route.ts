import { NextRequest, NextResponse } from "next/server";
import { getFile } from "@/lib/minio";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const { key: keyParts } = await params;
  const key = keyParts.join("/");

  try {
    const result = await getFile(key);
    if (!result.Body) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await result.Body.transformToByteArray();
    const headers = new Headers();
    headers.set("Content-Type", result.ContentType || "application/octet-stream");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");

    return new NextResponse(Buffer.from(body), { headers });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
