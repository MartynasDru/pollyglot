import { useState } from "react";
import { fetchTranslation } from "./api";
import { GREETING } from "./constants";
import MessageList from "./MessageList";
import TranslateForm from "./TranslateForm";
import type { Language, Message } from "./types";

function TranslateChat() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);

  function addMessage(message: Message) {
    setMessages((current) => [...current, message]);
  }

  async function handleTranslate(text: string, language: Language) {
    addMessage({ from: "user", text });

    try {
      const translation = await fetchTranslation(text, language);
      addMessage({ from: "polly", text: translation, lang: language.code });
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <main className="chat">
      <MessageList messages={messages} />
      <TranslateForm onTranslate={handleTranslate} />
    </main>
  );
}

export default TranslateChat;
