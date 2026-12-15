import { fileURLToPath } from "node:url";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { translate } from "./translate.js";

const LANGUAGES = ["french", "spanish", "japanese"];
// Keep in sync with MAX_TEXT_LENGTH in src/features/translate/constants.ts
const MAX_TEXT_LENGTH = 1000;
const REQUESTS_PER_MINUTE = 10;
const PORT = Number(process.env.PORT) || 3000;
// The folder that "npm run build" creates
const BUILD_FOLDER = fileURLToPath(new URL("../dist", import.meta.url));

const app = express();

// A host puts its own servers (proxies) between visitors and this one, so every
// request seems to come from them. This says how many there are, so Express can
// find the visitor's real address. Locally there are none.
app.set("trust proxy", Number(process.env.PROXY_COUNT) || 0);

// Counts requests per visitor address. The counts are kept in memory, so they
// start again when the server restarts.
const translateLimiter = rateLimit({
  windowMs: 60_000,
  limit: REQUESTS_PER_MINUTE,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    code: "TOO_MANY_REQUESTS",
    error: "You're sending messages too fast. Please wait a minute.",
  },
});

app.use(express.static(BUILD_FOLDER));
app.use("/api/translate", translateLimiter);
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

app.listen(PORT, (error) => {
  if (error) throw error;
  console.log(`Server listening on port ${PORT}`);
});
