import { useEffect, useRef } from "react";
import type { Message } from "./types";

type Props = {
  messages: Message[];
  partial: Message | null;
  isLoading: boolean;
  error?: string;
  onRetry: () => void;
  onClear: () => void;
};

function MessageList({
  messages,
  partial,
  isLoading,
  error,
  onRetry,
  onClear,
}: Props) {
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view
  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight });
  }, [messages, partial, isLoading, error]);

  // Both buttons disappear when used, so move keyboard focus to the list
  // instead of losing it
  function handleRetry() {
    listRef.current?.focus();
    onRetry();
  }

  function handleClear() {
    listRef.current?.focus();
    onClear();
  }

  return (
    <>
      {messages.length > 1 && (
        <button
          className="clear-button"
          type="button"
          disabled={isLoading}
          onClick={handleClear}
        >
          Clear chat
        </button>
      )}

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

        {/* aria-live="off": screen readers read the finished message instead of
            every piece */}
        {partial && (
          <p
            className="message message-polly"
            lang={partial.lang}
            aria-live="off"
          >
            {partial.text}
          </p>
        )}

        {isLoading && !partial && (
          <p className="message message-polly typing">
            <span className="visually-hidden">Translating…</span>
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </p>
        )}

        {error && (
          <div className="message message-error">
            <p>{error}</p>
            <button type="button" onClick={handleRetry}>
              Try again
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default MessageList;
