
import { NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { getSessionUser } from "@/lib/auth";
import { uiLanguages } from "@/lib/ui-languages";

function makePrompt(preferredLanguage: string) {
  return `
Generate exactly 20 unique multiple-choice questions for a Kannada language learner. Write all question wording, answer options, and explanations in ${preferredLanguage}. Keep Kannada vocabulary and example phrases in Kannada script, with their meanings explained in ${preferredLanguage}.

Requirements:
- Mix Kannada vocabulary, English-to-Kannada translation, Kannada-to-English meaning, grammar and everyday expressions.
- Use beginner and intermediate difficulty.
- Every question must have exactly 4 answer options.
- Exactly one option must be correct.
- Provide a short explanation.
- Avoid repeating questions.
- Ensure Kannada spelling and meanings are accurate.

Return ONLY valid JSON in this format:
{
  "questions": [
    {
      "question": "What does ನಮಸ್ಕಾರ mean?",
      "options": ["Hello", "Water", "House", "Food"],
      "correctAnswer": "Hello",
      "explanation": "ನಮಸ್ಕಾರ is a Kannada greeting meaning Hello."
    }
  ]
}
`;
}

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const preferredLanguage = uiLanguages.find((item) => item.code === user.preferredLanguage)?.name ?? "English";
  const delays = [1000, 2500, 5000];
  let lastError = "Unknown Gemini error";
  let lastStatus: number | undefined;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await gemini.models.generateContent({
        model: "gemini-2.5-flash",
        contents: makePrompt(preferredLanguage),
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text;

      if (!responseText) {
        throw new Error("Gemini returned an empty response.");
      }

      const parsed = JSON.parse(responseText);
      const questions = parsed.questions;

      if (!Array.isArray(questions)) {
        throw new Error("Gemini returned an invalid questions array.");
      }

      const validQuestions = questions.filter((q: unknown) => {
        if (!q || typeof q !== "object") return false;

        const item = q as Record<string, unknown>;

        return (
          typeof item.question === "string" &&
          Array.isArray(item.options) &&
          item.options.length === 4 &&
          item.options.every(
            (option: unknown) => typeof option === "string"
          ) &&
          typeof item.correctAnswer === "string" &&
          item.options.includes(item.correctAnswer) &&
          typeof item.explanation === "string"
        );
      });

      if (validQuestions.length < 20) {
        throw new Error(
          `Only ${validQuestions.length} valid questions were generated.`
        );
      }

      const formattedQuestions = validQuestions
        .slice(0, 20)
        .map((q: Record<string, unknown>) => ({
          question: q.question,
          options: q.options,
          answer: q.correctAnswer,
          explanation: q.explanation,
        }));

      return NextResponse.json({
        questions: formattedQuestions,
      });

    } catch (error: unknown) {
      const err = error as {
        status?: number;
        code?: number | string;
        message?: string;
      };

      lastError = err.message || "Unknown Gemini error";
      lastStatus =
        typeof err.status === "number"
          ? err.status
          : typeof err.code === "number"
            ? err.code
            : undefined;

      console.error("Gemini practice quiz error:", error);

      const temporary =
        lastStatus === 503 ||
        lastStatus === 429 ||
        lastStatus === 500 ||
        lastStatus === 502 ||
        lastStatus === 504 ||
        err.code === "UNAVAILABLE" ||
        err.code === "RESOURCE_EXHAUSTED" ||
        /503|429|500|UNAVAILABLE|RESOURCE_EXHAUSTED/i.test(lastError);

      if (!temporary || attempt === delays.length) {
        break;
      }

      await sleep(delays[attempt]);
    }
  }

  const responseStatus =
    lastStatus === 429 ? 429 :
    lastStatus === 503 ? 503 :
    lastStatus === 401 || lastStatus === 403 ? lastStatus :
    500;

  return NextResponse.json(
    {
      error: "Could not generate the Kannada quiz.",
      details: lastError,
    },
    { status: responseStatus }
  );
}
