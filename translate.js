// Returns the translated text as a string.
// Throws if the translation fails; server.js turns that into a 502 response.
export async function translate(text, language) {
  // TODO: call the model here and return its translation
  return `[fake ${language}] ${text}`;
}
