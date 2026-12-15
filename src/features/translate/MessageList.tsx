import { useEffect, useRef } from "react";
import type { Message } from "./types";

type Props = {
  messages: Message[];
  isLoading: boolean;
};

function MessageList({ messages, isLoading }: Props) {
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view
  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight });
  }, [messages, isLoading]);

  return (
    <div
      className="messages"
      ref={listRef}
      role="log"
      tabIndex={0}
      aria-label="Translations"
    >
      {messages.map((message, index) => (
        <p
          key={index}
          className={`message message-${message.from}`}
          lang={message.lang}
        >
          {message.text}
        </p>
      ))}

      {isLoading && (
        <p className="message message-polly typing">
          <span className="visually-hidden">Translating…</span>
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </p>
      )}
    </div>
  );
}

export default MessageList;
