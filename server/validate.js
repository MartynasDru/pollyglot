const LANGUAGES = ["french", "spanish", "japanese"];
// Keep in sync with MAX_TEXT_LENGTH in src/features/translate/constants.ts
const MAX_TEXT_LENGTH = 1000;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// A UUID is a long random ID, such as the ones crypto.randomUUID() makes
export function isUuid(value) {
  return typeof value === "string" && UUID.test(value);
}

// Returns what's wrong with the request body as { code, error }, or null if
// it's fine.
export function validateTranslationRequest(body) {
  // The body is undefined if the request wasn't sent as JSON
  const { text, language, sessionId } = body || {};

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

  // Pages opened before sessions were added don't send one
  if (sessionId !== undefined && !isUuid(sessionId)) {
    return {
      code: "INVALID_SESSION",
      error: "The session ID isn't valid",
    };
  }

  return null;
}
