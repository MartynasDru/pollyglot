const LANGUAGES = ["french", "spanish", "japanese"];
// Keep in sync with MAX_TEXT_LENGTH in src/features/translate/constants.ts
const MAX_TEXT_LENGTH = 1000;

// Returns what's wrong with the request body as { code, error }, or null if
// it's fine.
export function validateTranslationRequest(body) {
  // The body is undefined if the request wasn't sent as JSON
  const { text, language } = body || {};

  if (typeof text !== "string" || !text.trim()) {
    return {
      code: "TEXT_MISSING",
      error: "Please provide text to translate",
    };
  }

  if (text.length > MAX_TEXT_LENGTH) {
    return {
      code: "TEXT_TOO_LONG",
      error: `Text can be at most ${MAX_TEXT_LENGTH} characters`,
    };
  }

  if (
    typeof language !== "string" ||
    !LANGUAGES.includes(language.toLowerCase())
  ) {
    return {
      code: "INVALID_LANGUAGE",
      error: `Language must be one of: ${LANGUAGES.join(", ")}`,
    };
  }

  return null;
}
