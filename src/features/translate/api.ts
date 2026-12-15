import type { Language } from "./types";

// Returns the translated text, or throws if the request fails
export async function fetchTranslation(
  text: string,
  language: Language,
): Promise<string> {
  const res = await fetch("/api/translate", {
    method: "POST",
    body: JSON.stringify({ text, language: language.value }),
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(`${data.code}: ${data.error}`);
  }

  return data.translation;
}
