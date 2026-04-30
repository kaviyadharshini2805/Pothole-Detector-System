import { anthropic } from "@workspace/integrations-anthropic-ai";

export interface PotholeDetectionResult {
  detected: boolean;
  confidence: number;
  notes: string;
}

const SYSTEM_PROMPT = `You are an expert road infrastructure inspector. \
Look at the image and decide whether it shows a real pothole or significant road surface damage \
(cracks, broken asphalt, sinkholes, etc).

Reply with strict JSON of the form:
{ "detected": true|false, "confidence": <number 0-1>, "notes": "<one short sentence>" }

- detected: true only if a pothole or notable road damage is clearly visible.
- confidence: how sure you are, between 0 and 1.
- notes: one sentence describing what you see (size, severity, location). Keep under 120 characters.

Output ONLY the JSON object, no markdown, no prose.`;

interface ImageInput {
  base64: string;
  mediaType: "image/jpeg" | "image/png" | "image/gif" | "image/webp";
}

export async function detectPothole(
  image: ImageInput,
): Promise<PotholeDetectionResult> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 256,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: image.mediaType,
              data: image.base64,
            },
          },
          {
            type: "text",
            text: "Inspect this photo and respond with the JSON.",
          },
        ],
      },
    ],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  const text = textBlock?.type === "text" ? textBlock.text : "";

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return { detected: false, confidence: 0, notes: "AI response unparseable" };
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]) as PotholeDetectionResult;
    const confidence = Math.max(0, Math.min(1, Number(parsed.confidence) || 0));
    return {
      detected: Boolean(parsed.detected) && confidence >= 0.5,
      confidence,
      notes: typeof parsed.notes === "string" ? parsed.notes.slice(0, 200) : "",
    };
  } catch {
    return { detected: false, confidence: 0, notes: "AI response unparseable" };
  }
}

export function inferMediaType(
  contentType: string | undefined,
): ImageInput["mediaType"] {
  const ct = (contentType ?? "").toLowerCase();
  if (ct.includes("png")) return "image/png";
  if (ct.includes("gif")) return "image/gif";
  if (ct.includes("webp")) return "image/webp";
  return "image/jpeg";
}
