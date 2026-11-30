/** Gemini copy helper for event blurbs / details. */

export type EventAiCopy = {
  blurb: string;
  details: string;
};

export async function generateEventCopy(input: {
  name: string;
  dayLabel: string;
  dateLabel: string;
  imageBase64?: string;
  mimeType?: string;
}): Promise<EventAiCopy> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    return {
      blurb: `${input.name} at Tribeca Cafe, Kompally.`,
      details: `${input.name} · ${input.dayLabel} ${input.dateLabel}. Live at Tribeca Cafe, Kompally. Book single or couple tickets online.`,
    };
  }

  const prompt = `You write short, punchy cafe-event copy for Tribeca Cafe in Kompally, Hyderabad.
Event: ${input.name}
When: ${input.dayLabel} ${input.dateLabel}

Return ONLY valid JSON with keys:
- "blurb": max 12 words, energetic one-liner for a ticket card
- "details": 2 short sentences for an "Event details" section (no hashtags, no emoji spam)

Tone: nightlife cafe, warm, local Hyderabad.`;

  const parts: Array<Record<string, unknown>> = [{ text: prompt }];
  if (input.imageBase64 && input.mimeType) {
    parts.unshift({
      inline_data: {
        mime_type: input.mimeType,
        data: input.imageBase64,
      },
    });
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 256 },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[gemini]", res.status, errText.slice(0, 400));
    throw new Error("Gemini request failed");
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Gemini returned no JSON");
  const parsed = JSON.parse(jsonMatch[0]) as Partial<EventAiCopy>;
  return {
    blurb: String(parsed.blurb || "").trim().slice(0, 120) || `${input.name} at Tribeca.`,
    details: String(parsed.details || "").trim().slice(0, 420) || String(parsed.blurb || "").trim(),
  };
}

/** Pack short + long copy into Event.blurb until a dedicated column exists. */
export function packEventBlurb(blurb: string, details: string) {
  const short = blurb.trim();
  const long = details.trim();
  if (!long || long === short) return short;
  return `${short}\n---\n${long}`;
}

export function unpackEventBlurb(raw: string | null | undefined): {
  blurb: string;
  details: string;
} {
  const text = (raw || "").trim();
  if (!text) return { blurb: "", details: "" };
  const parts = text.split(/\n---\n/);
  if (parts.length >= 2) {
    return { blurb: parts[0].trim(), details: parts.slice(1).join("\n---\n").trim() };
  }
  return { blurb: text, details: text };
}
