
import { NextRequest, NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!(await getSessionUser())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  try {
    const body = await request.json();

    const text =
      typeof body.text === "string" ? body.text.trim() : "";

    const sourceLanguage = body.sourceLanguage || "Auto-detect";
    const mode = body.mode || "translate";

    if (!text) {
      return NextResponse.json(
        { error: "Please enter some text." },
        { status: 400 }
      );
    }

    if (text.length > 5000) {
      return NextResponse.json(
        { error: "Text must be under 5000 characters." },
        { status: 400 }
      );
    }

    const prompt = `
You are an expert multilingual language assistant.

Selected input language: ${sourceLanguage}

Original user input:
${text}

Identify the actual language of the original input.

Return ONLY valid JSON in this exact structure:

{
  "detectedLanguage": "Detected language name",
  "sourceScript": "Original text in its natural writing system",
  "sourceRomanized": "Original text written in English letters",
  "kannada": "",
  "kanenglish": ""
}

Rules:

1. Preserve the original meaning and wording in sourceScript.
2. sourceScript must use the natural writing system of the detected language.
3. For English input, sourceRomanized must be an empty string.
4. For Tamil, provide Tanglish.
5. For Hindi, provide Hinglish.
6. For Telugu, provide Tenglish.
7. For Malayalam, provide Manglish.
8. For Kannada, provide KanEnglish.
9. For other languages, provide readable Roman transliteration.
10. sourceRomanized represents the original input, not a translation.
11. Never invent words that were not present in the original input.

${mode === "translate"
  ? `
12. Translate the original input into accurate, natural Kannada.
13. Return the Kannada translation in Kannada script in "kannada".
14. Return the same Kannada translation in English letters in "kanenglish".
15. Preserve the meaning and tone.
`
  : `
12. This is original-text preparation only.
13. Leave "kannada" as an empty string.
14. Leave "kanenglish" as an empty string.
`}

Do not return explanations or additional JSON fields.
`;

    const response = await gemini.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");

    if (!result.sourceScript) {
      throw new Error("Could not prepare original text.");
    }

    if (mode === "translate" && (!result.kannada || !result.kanenglish)) {
      throw new Error("Invalid translation response.");
    }

    return NextResponse.json({
      success: true,
      detectedLanguage: result.detectedLanguage || sourceLanguage,
      sourceScript: result.sourceScript || text,
      sourceRomanized: result.sourceRomanized || "",
      kannada: result.kannada || "",
      kanenglish: result.kanenglish || "",
    });
  } catch (error) {
    console.error("Translation error:", error);

    return NextResponse.json(
      { error: "Translation failed. Please try again." },
      { status: 500 }
    );
  }
}
