import type { Language } from "./types";

const UNKNOWN_ERROR = "Something went wrong. Please try again.";
const NETWORK_ERROR =
  "I can't reach the server. Check your connection and try again.";

// Returns the translated text. If anything fails, throws an Error whose
// message can be shown to the user.
export async function fetchTranslation(
  text: string,
  language: Language,
): Promise<string> {
  let res: Response;

  try {
    res = await fetch("/api/translate", {
      method: "POST",
      body: JSON.stringify({ text, language: language.value }),
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (cause) {
    throw new Error(NETWORK_ERROR, { cause });
  }

  // The body isn't JSON if the request never reached our server code
  const data = await res.json().catch(() => null);

  if (!res.ok || !data?.translation) {
    throw new Error(data?.error ?? UNKNOWN_ERROR);
  }

  return data.translation;
}
