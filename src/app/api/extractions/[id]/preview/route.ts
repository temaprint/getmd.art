import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PREVIEW_PROMPT = `You are a front-end designer. Based on the DESIGN.md document below, generate a single minimalistic HTML preview page that visually represents this design system.

Requirements:
- Return ONLY the HTML code, no explanations
- Use inline CSS in a <style> tag, no external resources
- The page should be a visual summary — like a design mood board / style tile
- Include these sections laid out on one page:
  1. A header/nav area using the site's typography and colors
  2. Color palette swatches (all colors from the system)
  3. Typography showcase (headings h1-h4, body text, a link)
  4. 2-3 sample components (buttons, cards, inputs — whatever the design describes)
  5. A simple footer
- Make it look clean, modern, and representative of the described style
- Use the exact colors, fonts, spacing, shadows, and border-radius from the design system
- The page should be self-contained and work in an iframe
- Keep it under 20KB of HTML
- Use width: 100%; max-width: 800px; margin: 0 auto; for the container
- Do NOT use any images or external URLs
- Use system fonts if specific fonts aren't available via CSS (don't load Google Fonts)

Here is the DESIGN.md:`;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await AuthService.getUserFromRequest();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "AI not configured" }, { status: 503 });
  }

  const { id } = await params;

  const extraction = await prisma.extraction.findFirst({
    where: { id, userId: user.id },
  });

  if (!extraction) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://getmd.art",
        "X-Title": "getmd.art",
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-001",
        messages: [
          { role: "user", content: `${PREVIEW_PROMPT}\n\n${extraction.markdown}` },
        ],
        max_tokens: 16000,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Preview error:", response.status, err);
      return NextResponse.json(
        { error: `AI service error (${response.status})` },
        { status: 502 }
      );
    }

    const data = await response.json();
    let html = data.choices?.[0]?.message?.content;

    if (!html) {
      return NextResponse.json({ error: "Empty AI response" }, { status: 502 });
    }

    // Strip markdown code fences if present
    html = html.replace(/^```html?\n?/i, "").replace(/\n?```$/i, "").trim();

    await prisma.extraction.update({
      where: { id },
      data: { previewHtml: html },
    });

    return NextResponse.json({ previewHtml: html });
  } catch (err) {
    console.error("Preview error:", err);
    return NextResponse.json({ error: "Preview generation failed" }, { status: 500 });
  }
}
