import express from "express";
import { translate } from "./translate.js";

const LANGUAGES = ["french", "spanish", "japanese"];
// Keep in sync with MAX_TEXT_LENGTH in src/features/translate/constants.ts
const MAX_TEXT_LENGTH = 1000;

const app = express();

app.use(express.json());

app.post("/api/translate", async (req, res) => {
  const { text, language } = req.body || {};

  if (typeof text !== "string" || !text.trim()) {
    res.status(400).json({
      code: "TEXT_MISSING",
      error: "Please provide text to translate",
    });
    return;
  }

  if (text.length > MAX_TEXT_LENGTH) {
    res.status(400).json({
      code: "TEXT_TOO_LONG",
      error: `Text can be at most ${MAX_TEXT_LENGTH} characters`,
    });
    return;
  }

  if (
    typeof language !== "string" ||
    !LANGUAGES.includes(language.toLowerCase())
  ) {
    res.status(400).json({
      code: "INVALID_LANGUAGE",
      error: `Language must be one of: ${LANGUAGES.join(", ")}`,
    });
    return;
  }

  try {
    const translation = await translate(text, language);
    res.json({ translation });
  } catch (error) {
    console.error("Translation failed:", error?.status, error?.message);
    res.status(502).json({
      code: "TRANSLATION_FAILED",
      error: "Translation failed, please try again",
    });
  }
});

app.listen(3000, (error) => {
  if (error) throw error;
  console.log("Server listening on http://localhost:3000");
});
