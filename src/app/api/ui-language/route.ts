import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { gemini } from "@/lib/gemini";
import { uiCopy } from "@/lib/ui-copy";
import { isUiLanguageCode, uiLanguages } from "@/lib/ui-languages";

const translationCache = new Map<string, Record<string, string>>();

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const language = new URL(request.url).searchParams.get("language") ?? user.preferredLanguage;
  if (!isUiLanguageCode(language)) return NextResponse.json({ error: "Unsupported language." }, { status: 400 });
  if (language === "en") return NextResponse.json({ messages: uiCopy });
  const cached = translationCache.get(language);
  if (cached) return NextResponse.json({ messages: cached });

  const languageName = uiLanguages.find((item) => item.code === language)?.name;
  try {
    const result = await gemini.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Translate the values in this UI string map into ${languageName}. Keep the keys exactly unchanged. Return a JSON object with the same keys and translated string values only. Preserve all placeholders such as {name}, {theme}, {current}, {total}, {attempted}, {score}, {retry}, and {max}. Keep product names such as KannadaMitra and AI model names unchanged. Use natural, concise UI wording.\n\n${JSON.stringify(uiCopy)}`,
      config: { responseMimeType: "application/json" },
    });
    const parsed = JSON.parse(result.text ?? "") as Record<string, unknown>;
    const messages: Record<string, string> = {};
    for (const [key, source] of Object.entries(uiCopy)) {
      messages[key] = typeof parsed[key] === "string" && parsed[key] ? parsed[key] : source;
    }
    translationCache.set(language, messages);
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("UI language translation failed", error);
    return NextResponse.json({ error: "Could not load translations for this language." }, { status: 503 });
  }
}
