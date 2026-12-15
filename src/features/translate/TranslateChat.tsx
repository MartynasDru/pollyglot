import { useState } from "react";
import { fetchTranslation } from "./api";
import { GREETING } from "./constants";
import MessageList from "./MessageList";
import TranslateForm from "./TranslateForm";
import type { Language, Message } from "./types";

function TranslateChat() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [isLoading, setIsLoading] = useState(false);

  function addMessage(message: Message) {
    setMessages((current) => [...current, message]);
  }

  async function handleTranslate(text: string, language: Language) {
    addMessage({ from: "user", text });
    setIsLoading(true);

    try {
      const translation = await fetchTranslation(text, language);
      addMessage({ from: "polly", text: translation, lang: language.code });
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="chat">
      <MessageList messages={messages} isLoading={isLoading} />
      <TranslateForm onTranslate={handleTranslate} isLoading={isLoading} />
    </main>
  );
}

export default TranslateChat;
