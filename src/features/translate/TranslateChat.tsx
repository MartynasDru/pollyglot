import { useEffect, useState } from "react";
import { getSessions, streamTranslation } from "./api";
import { GREETING } from "./constants";
import MessageList from "./MessageList";
import TranslateForm from "./TranslateForm";
import type { FailedRequest, Language, Message } from "./types";

function TranslateChat() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  // The translation that is still arriving
  const [partial, setPartial] = useState<Message | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState<FailedRequest | null>(null);
  // Groups the translations of one chat in the database
  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());

  // Only logs past sessions for now. They will be shown on the page later.
  useEffect(() => {
    // In development React runs effects twice, so ignore the first result
    let ignore = false;

    getSessions()
      .then((sessions) => {
        if (!ignore) console.log("Past sessions:", sessions);
      })
      .catch((error) => {
        if (!ignore) console.error(error);
      });

    return () => {
      ignore = true;
    };
  }, []);

  function addMessage(message: Message) {
    setMessages((current) => [...current, message]);
  }

  async function requestTranslation(text: string, language: Language) {
    setFailed(null);
    setIsLoading(true);

    try {
      const toMessage = (translation: string): Message => ({
        from: "polly",
        text: translation,
        lang: language.code,
      });

      const translation = await streamTranslation(
        text,
        language,
        sessionId,
        (soFar) => setPartial(toMessage(soFar)),
      );
      addMessage(toMessage(translation));
    } catch (error) {
      console.error(error);
      setFailed({ text, language, reason: (error as Error).message });
    } finally {
      // Also removes a half-finished translation after an error
      setPartial(null);
      setIsLoading(false);
    }
  }

  function handleSend(text: string, language: Language) {
    addMessage({ from: "user", text });
    requestTranslation(text, language);
  }

  function handleRetry() {
    if (failed) requestTranslation(failed.text, failed.language);
  }

  function handleClear() {
    setMessages([GREETING]);
    setFailed(null);
    setSessionId(crypto.randomUUID());
  }

  return (
    <main className="chat">
      <MessageList
        messages={messages}
        partial={partial}
        isLoading={isLoading}
        error={failed?.reason}
        onRetry={handleRetry}
        onClear={handleClear}
      />
      <TranslateForm onTranslate={handleSend} isLoading={isLoading} />
    </main>
  );
}

export default TranslateChat;
