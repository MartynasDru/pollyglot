import { useState } from "react";
import Header from "./components/Header";
import MessageList from "./components/MessageList";
import TranslateForm from "./components/TranslateForm";
import { GREETING } from "./constants";
import type { Language, Message } from "./types";

function App() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);

  function addMessage(message: Message) {
    setMessages((current) => [...current, message]);
  }

  async function handleTranslate(text: string, language: Language) {
    addMessage({ from: "user", text });

    const res = await fetch("/api/translate", {
      method: "POST",
      body: JSON.stringify({ text, language: language.value }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(data);
      return;
    }

    addMessage({ from: "polly", text: data.translation, lang: language.code });
  }

  return (
    <div className="app">
      <Header />
      <main className="chat">
        <MessageList messages={messages} />
        <TranslateForm onTranslate={handleTranslate} />
      </main>
    </div>
  );
}

export default App;
