import { useState, type SubmitEvent } from "react";
import { LANGUAGES } from "../constants";
import type { Language } from "../types";
import LanguagePicker from "./LanguagePicker";

type Props = {
  onTranslate: (text: string, language: Language) => void;
};

function TranslateForm({ onTranslate }: Props) {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState(LANGUAGES[0]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) return;

    onTranslate(text, language);
    setText("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="text-field">
        <textarea
          aria-label="Text to translate"
          rows={2}
          value={text}
          onChange={(event) => setText(event.target.value)}
          required
        />
        <button type="submit" aria-label="Translate">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 2.5 22 12 3 21.5 5.5 12ZM5.5 12H14" />
          </svg>
        </button>
      </div>

      <LanguagePicker selected={language} onSelect={setLanguage} />
    </form>
  );
}

export default TranslateForm;
