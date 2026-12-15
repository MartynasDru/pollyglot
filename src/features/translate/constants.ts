import frenchFlag from "../../assets/fr-flag.png";
import japaneseFlag from "../../assets/jpn-flag.png";
import spanishFlag from "../../assets/sp-flag.png";
import type { Language, Message } from "./types";

export const LANGUAGES: Language[] = [
  { value: "french", code: "fr", label: "French", flag: frenchFlag },
  { value: "spanish", code: "es", label: "Spanish", flag: spanishFlag },
  { value: "japanese", code: "ja", label: "Japanese", flag: japaneseFlag },
];

export const GREETING: Message = {
  from: "polly",
  text: "Select the language you want me to translate into, type your text and hit send!",
};
