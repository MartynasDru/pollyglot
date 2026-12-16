import type { Language, Session } from "./types";

const UNKNOWN_ERROR = "Something went wrong. Please try again.";
const NETWORK_ERROR =
  "I can't reach the server. Check your connection and try again.";
const CONNECTION_LOST = "The connection was lost. Please try again.";

// Calls onText with all the text so far each time more arrives, and returns the
// full translation at the end. If anything fails, throws an Error whose message
// can be shown to the user.
export async function streamTranslation(
  text: string,
  language: Language,
  sessionId: string,
  onText: (textSoFar: string) => void,
): Promise<string> {
  let res: Response;

  try {
    res = await fetch("/api/translate", {
      method: "POST",
      body: JSON.stringify({ text, language: language.value, sessionId }),
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (cause) {
    throw new Error(NETWORK_ERROR, { cause });
  }

  if (!res.ok || !res.body) {
    // The body isn't JSON if the request never reached our server code
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? UNKNOWN_ERROR);
  }

  let translation = "";

  for await (const line of readLines(res.body)) {
    const data = JSON.parse(line);

    if (data.error) throw new Error(data.error);
    if (data.done) return translation.trim();

    translation += data.piece;
    onText(translation.trim());
  }

  // The stream ended without { done: true }, so part of the text is missing
  throw new Error(UNKNOWN_ERROR);
}

// Returns this visitor's past sessions, newest first
export async function getSessions(): Promise<Session[]> {
  const res = await fetch("/api/sessions");
  if (!res.ok) throw new Error(`Loading sessions failed: ${res.status}`);
  return res.json();
}

// The network can split or join lines, so collect text until a line is complete
async function* readLines(body: ReadableStream<Uint8Array<ArrayBuffer>>) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let unfinished = "";

  while (true) {
    const { value, done } = await reader.read().catch((cause) => {
      throw new Error(CONNECTION_LOST, { cause });
    });
    if (done) return;

    const lines = (unfinished + value).split("\n");
    unfinished = lines.pop() ?? "";
    yield* lines;
  }
}
