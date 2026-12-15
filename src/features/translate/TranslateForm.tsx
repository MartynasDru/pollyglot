import { useState, type SubmitEvent } from "react";
import { LANGUAGES, MAX_TEXT_LENGTH } from "./constants";
import type { Language } from "./types";
import LanguagePicker from "./LanguagePicker";

type Props = {
  onTranslate: (text: string, language: Language) => void;
  isLoading: boolean;
};

function TranslateForm({ onTranslate, isLoading }: Props) {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState(LANGUAGES[0]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || !text.trim()) return;

    onTranslate(text, language);
    setText("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="text-field">
        <textarea
          aria-label="Text to translate"
          rows={2}
          maxLength={MAX_TEXT_LENGTH}
          value={text}
          onChange={(event) => setText(event.target.value)}
          required
        />
        {/* aria-disabled, unlike disabled, keeps keyboard focus on the button */}
        <button type="submit" aria-label="Translate" aria-disabled={isLoading}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 2.5 22 12 3 21.5 5.5 12ZM5.5 12H14" />
          </svg>
        </button>
      </div>

      {/* The field silently cuts off longer text, so say why */}
      <p className="length-hint" role="status">
        {text.length >= MAX_TEXT_LENGTH &&
          `That's the maximum of ${MAX_TEXT_LENGTH} characters.`}
      </p>

      <LanguagePicker selected={language} onSelect={setLanguage} />
    </form>
  );
}

export default TranslateForm;
