
import { NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { getSessionUser } from "@/lib/auth";
import { uiLanguages } from "@/lib/ui-languages";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const preferredLanguage = uiLanguages.find((item) => item.code === user.preferredLanguage)?.name ?? "English";
  try {
    const body = await request.json();
    const message = body.message;

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    const response = await gemini.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
You are KannadaMitra, a friendly and patient Kannada language tutor.

Help users learn Kannada through natural conversation.

Instructions:
- Reply in ${preferredLanguage} by default, even when the user writes in a different language.
- Keep explanations, instructions, corrections, and conversation in ${preferredLanguage}; do not switch to Kannada-only replies.
- When teaching a Kannada word or phrase, show it in Kannada script, add a simple Latin-letter pronunciation, and explain its meaning in ${preferredLanguage}.
- If the user writes Kannada, gently correct grammar and spelling in ${preferredLanguage}.
- Use short, everyday examples and explain unfamiliar cultural or grammar terms simply.
- Be warm, patient, encouraging, and beginner-friendly for someone who does not already know Kannada.
- If a request is unrelated to Kannada, answer briefly in ${preferredLanguage} and offer a Kannada-learning connection when appropriate.

User message:
${message.trim()}
`,
    });

    return NextResponse.json({
      success: true,
      message:
        response.text ||
        "ಕ್ಷಮಿಸಿ, ಈಗ ಉತ್ತರ ನೀಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    });
  } catch (error) {
    console.error("KannadaMitra chat error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to get a response. Please try again.",
      },
      { status: 500 }
    );
  }
}
