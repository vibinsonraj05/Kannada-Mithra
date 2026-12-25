
import { NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  if (!(await getSessionUser())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  try {
    const body = await request.json();
    const image = body.image;

    if (!image || typeof image !== "string") {
      return NextResponse.json(
        { error: "Please upload or capture an image." },
        { status: 400 }
      );
    }

    const match = image.match(
      /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/
    );

    if (!match) {
      return NextResponse.json(
        { error: "Invalid image format." },
        { status: 400 }
      );
    }

    const mimeType = match[1];
    const imageData = match[2];

    const response = await gemini.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageData,
              },
            },
            {
              text: `Read all clearly visible text in this image.
Translate the extracted text into natural Kannada.
Also provide Kannada pronunciation using English letters.

Return ONLY valid JSON:
{
  "extractedText": "Text found in image",
  "kannada": "Kannada translation",
  "kanenglish": "Pronunciation in English letters"
}

If no readable text is found, return empty strings.
Do not invent text.`,
            },
          ],
        },
      ],
    });

    const result = response.text;

    if (!result) {
      throw new Error("Gemini returned an empty response.");
    }

    const cleaned = result
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const translation = JSON.parse(cleaned);

    return NextResponse.json({
      extractedText: translation.extractedText ?? "",
      kannada: translation.kannada ?? "",
      kanenglish: translation.kanenglish ?? "",
    });
  } catch (error) {
    console.error("Camera API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to process the image.",
      },
      { status: 500 }
    );
  }
}
