import { LANGUAGES } from "../constants";
import type { Language } from "../types";

type Props = {
  selected: Language;
  onSelect: (language: Language) => void;
};

function LanguagePicker({ selected, onSelect }: Props) {
  return (
    <fieldset className="languages">
      <legend className="visually-hidden">Translate into</legend>
      {LANGUAGES.map((language) => (
        <label key={language.value} title={language.label}>
          <input
            className="visually-hidden"
            type="radio"
            name="language"
            value={language.value}
            checked={language.value === selected.value}
            onChange={() => onSelect(language)}
          />
          <img src={language.flag} alt={language.label} />
        </label>
      ))}
    </fieldset>
  );
}

export default LanguagePicker;
