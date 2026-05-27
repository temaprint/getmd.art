import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const STYLE_PROMPTS: Record<string, string> = {
  precise: `You are a senior design systems engineer. Improve the following DESIGN.md document:

1. **Structure**: Better organize sections with clear hierarchy
2. **Details**: Expand vague descriptions with specific, actionable values (exact px/rem, color formats, etc.)
3. **Missing sections**: If important design aspects are missing (shadows, borders, transitions, responsive behavior), add them based on what's described
4. **Consistency**: Ensure naming conventions and formatting are uniform throughout
5. **Actionability**: Every section should contain values a developer can directly use in code`,
  rocknroll: `You are a design punk rock engineer. Rewrite the DESIGN.md with raw energy and attitude:

1. **Vibe**: Describe the design like you're reviewing a rock album — bold, loud, unapologetic
2. **Personality**: Give every design element a character — "this button screams click me like a stadium anthem"
3. **Contrast**: Highlight what makes this design dangerous and different from boring templates
4. **Edge**: Point out where the design breaks rules (in a good way) and where it should break more
5. **Impact**: Focus on what hits the user like a power chord on first visit`,
  indiehacker: `You are an indie hacker who ships fast and cares about what matters. Improve the DESIGN.md:

1. **Ship it**: Cut the fluff — keep only what moves the needle for conversion and user delight
2. **Bootstrap lens**: Suggest how to achieve this look with minimal tools (Tailwind, simple CSS, free fonts)
3. **Personality over polish**: Emphasize the maker's voice — quirks and authenticity beat corporate perfection
4. **Practical**: Every recommendation should be something a solo dev can implement in under an hour
5. **Growth-minded**: Point out design choices that build trust and drive signups`,
  storytelling: `You are a creative director who thinks in narratives. Rewrite the DESIGN.md as a visual story:

1. **Scene-setting**: Describe each page section as a scene — what mood, what tension, what resolution
2. **Emotional arc**: Map how the design guides the user through feelings (curiosity → trust → action)
3. **Character design**: Treat UI elements as characters — the hero CTA, the wise testimonial, the mysterious footer
4. **Show don't tell**: Replace generic descriptions with vivid, specific imagery words
5. **Pacing**: Analyze the visual rhythm — where does the design breathe, where does it accelerate`,
};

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
    return NextResponse.json({ error: "AI enhancement not configured" }, { status: 503 });
  }

  const { id } = await params;

  const extraction = await prisma.extraction.findFirst({
    where: { id, userId: user.id },
  });

  if (!extraction) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: { style?: string; prompt?: string } = {};
  try {
    body = await request.json();
  } catch {}

  const styleKey = body.style || "precise";
  const stylePrompt = STYLE_PROMPTS[styleKey] || STYLE_PROMPTS.precise;
  const customPrompt = body.prompt?.trim();

  const systemPrompt = `${stylePrompt}

Rules:
- Keep the same section structure, just improve content within each
- Do NOT remove any existing data — only add detail and clarity
- Use markdown formatting consistently
- Return ONLY the improved DESIGN.md content, no explanations${customPrompt ? `\n\nAdditional user instructions: ${customPrompt}` : ""}`;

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
          { role: "user", content: `${systemPrompt}\n\nHere is the current DESIGN.md to improve:\n\n${extraction.markdown}` },
        ],
        max_tokens: 16000,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("OpenRouter error:", response.status, err);
      return NextResponse.json(
        { error: `AI service error (${response.status})` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const enhanced = data.choices?.[0]?.message?.content;

    if (!enhanced) {
      return NextResponse.json({ error: "Empty AI response" }, { status: 502 });
    }

    // Save enhanced version
    await prisma.extraction.update({
      where: { id },
      data: { markdown: enhanced },
    });

    return NextResponse.json({ markdown: enhanced });
  } catch (err) {
    console.error("Enhance error:", err);
    return NextResponse.json(
      { error: "Enhancement failed" },
      { status: 500 }
    );
  }
}
