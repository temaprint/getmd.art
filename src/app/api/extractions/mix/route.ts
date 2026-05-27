import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MIX_PROMPTS: Record<string, string> = {
  fusion: `You are a senior design systems engineer tasked with creating a fusion of multiple design systems.

Analyze the provided DESIGN.md documents from different websites. Create a single, unified DESIGN.md that takes the best elements from each:

1. **Pick the strongest aspects**: Take typography from the site that does it best, colors from the most refined palette, layout from the cleanest structure, etc.
2. **Create harmony**: Blend the styles into a cohesive system — not a Frankenstein, but a thoughtful remix
3. **Resolve conflicts**: When styles contradict, choose the more impactful/modern approach and explain why
4. **Fill gaps**: If one system covers shadows well and another covers animations, combine both
5. **Unify tokens**: Merge color palettes, spacing scales, and typography into one consistent set`,
  moodboard: `You are a creative director building a mood board from multiple design sources.

Take these DESIGN.md documents and create a new design system that captures the collective mood:

1. **Extract the vibe**: What feeling do these sites share? Name it and build around it
2. **Cherry-pick moments**: Take the most striking visual moment from each site and make it central
3. **Tension and contrast**: Keep interesting contrasts between the sources — don't flatten everything
4. **Aspirational**: The result should feel like a step up from any individual source
5. **Narrative**: The new system should tell a story about what these designs could become together`,
  dna: `You are a design DNA scientist. Extract the genetic code from these websites.

Analyze the DESIGN.md documents and create a new hybrid design system:

1. **Dominant traits**: Identify which design patterns appear across multiple sources (those are dominant genes)
2. **Recessive gems**: Find unique elements that appear only once but are brilliant (those are recessive genes worth keeping)
3. **Mutations**: Suggest new design ideas that naturally evolve from combining these systems
4. **Evolutionary fitness**: Every included element should serve a clear purpose in the final system
5. **Phenotype**: The resulting design system should look like a natural evolution, not a collage`,
};

export async function POST(request: NextRequest) {
  const user = await AuthService.getUserFromRequest();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "AI not configured" }, { status: 503 });
  }

  let body: { ids?: string[]; style?: string; prompt?: string } = {};
  try {
    body = await request.json();
  } catch {}

  const ids = body.ids || [];
  if (ids.length < 2) {
    return NextResponse.json({ error: "Select at least 2 extractions to mix" }, { status: 400 });
  }

  const extractions = await prisma.extraction.findMany({
    where: { id: { in: ids }, userId: user.id },
    select: { id: true, url: true, title: true, markdown: true },
  });

  if (extractions.length < 2) {
    return NextResponse.json({ error: "Not enough extractions found" }, { status: 404 });
  }

  const styleKey = body.style || "fusion";
  const stylePrompt = MIX_PROMPTS[styleKey] || MIX_PROMPTS.fusion;
  const customPrompt = body.prompt?.trim();

  const sources = extractions.map((e, i) => ({
    index: i + 1,
    url: e.url,
    title: e.title || new URL(e.url).hostname,
  }));

  const combinedMarkdown = extractions
    .map((e, i) => `--- SITE ${i + 1}: ${e.title || new URL(e.url).hostname} (${e.url}) ---\n\n${e.markdown}`)
    .join("\n\n");

  const systemPrompt = `${stylePrompt}

Rules:
- Create a single, unified DESIGN.md document
- Use markdown formatting consistently
- Return ONLY the new DESIGN.md content, no explanations
- At the top, list the sources that inspired the mix${customPrompt ? `\n\nAdditional user instructions: ${customPrompt}` : ""}`;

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
          {
            role: "user",
            content: `${systemPrompt}\n\nSources:\n${sources.map((s) => `- ${s.index}. ${s.title} (${s.url})`).join("\n")}\n\nHere are the DESIGN.md documents to mix:\n\n${combinedMarkdown}`,
          },
        ],
        max_tokens: 16000,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Mix error:", response.status, err);
      return NextResponse.json(
        { error: `AI service error (${response.status})` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const mixed = data.choices?.[0]?.message?.content;

    if (!mixed) {
      return NextResponse.json({ error: "Empty AI response" }, { status: 502 });
    }

    // Save mix as a new extraction
    const title = `Mix: ${extractions.map((e) => e.title || new URL(e.url).hostname).join(" + ")}`;

    const newExtraction = await prisma.extraction.create({
      data: {
        userId: user.id,
        url: extractions[0].url,
        title,
        markdown: mixed,
        visibility: "private",
        options: "[]",
        modelTarget: "universal",
      },
    });

    return NextResponse.json({
      markdown: mixed,
      extraction: {
        id: newExtraction.id,
        title: newExtraction.title,
        slug: newExtraction.slug,
      },
    });
  } catch (err) {
    console.error("Mix error:", err);
    return NextResponse.json({ error: "Mix failed" }, { status: 500 });
  }
}
