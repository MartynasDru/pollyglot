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
