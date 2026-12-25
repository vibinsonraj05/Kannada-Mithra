export const uiLanguages = [
  { code: "en", name: "English" },
  { code: "ta", name: "Tamil" },
  { code: "hi", name: "Hindi" },
  { code: "te", name: "Telugu" },
  { code: "ml", name: "Malayalam" },
  { code: "mr", name: "Marathi" },
  { code: "bn", name: "Bengali" },
  { code: "ur", name: "Urdu" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "es", name: "Spanish" },
  { code: "ar", name: "Arabic" },
  { code: "ja", name: "Japanese" },
  { code: "zh", name: "Chinese" },
] as const;

export type UiLanguageCode = (typeof uiLanguages)[number]["code"];

export function isUiLanguageCode(value: unknown): value is UiLanguageCode {
  return typeof value === "string" && uiLanguages.some((language) => language.code === value);
}
