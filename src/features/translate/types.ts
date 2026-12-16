export type Language = {
  // Sent to the server
  value: string;
  // Language code, so browsers pick the right font and pronunciation
  code: string;
  label: string;
  flag: string;
};

export type Message = {
  from: "user" | "polly";
  text: string;
  lang?: string;
};

// One past chat, as the server returns it
export type Session = {
  id: string;
  createdAt: string;
  translations: { text: string; translation: string; language: string }[];
};

// Kept so the user can try again without retyping
export type FailedRequest = {
  text: string;
  language: Language;
  reason: string;
};
