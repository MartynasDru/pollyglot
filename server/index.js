import { fileURLToPath } from "node:url";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { streamTranslation } from "./translate.js";

const LANGUAGES = ["french", "spanish", "japanese"];
// Keep in sync with MAX_TEXT_LENGTH in src/features/translate/constants.ts
const MAX_TEXT_LENGTH = 1000;
const REQUESTS_PER_MINUTE = 10;
const PORT = Number(process.env.PORT) || 3000;
// The folder that "npm run build" creates
const BUILD_FOLDER = fileURLToPath(new URL("../dist", import.meta.url));

const TRANSLATION_FAILED = {
  code: "TRANSLATION_FAILED",
  error: "Translation failed, please try again",
};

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

// Adds security headers to every response. Must come before express.static,
// or the page itself would be sent without them.
app.use(helmet());

// Vite puts a hash of the content in these file names, so a changed file gets a
// new name and browsers can keep the old one without rechecking it. index.html
// isn't in this folder, so it's still rechecked and points to the newest files.
app.use(
  "/assets",
  express.static(`${BUILD_FOLDER}/assets`, { maxAge: "1y", immutable: true }),
);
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

  // Sends one JSON object per line: { piece } for each part of the translation,
  // then { done: true }, or { error } if it fails partway.
  const sendLine = (data) => res.write(JSON.stringify(data) + "\n");

  try {
    for await (const piece of streamTranslation(text, language)) {
      // The visitor left, so stop paying for the rest
      if (res.closed) return;

      if (!res.headersSent) {
        // Wait for real text, so an empty answer can still be a normal error
        if (!piece.trim()) continue;
        res.type("application/x-ndjson");
        // Asks proxies to pass the pieces on as they are
        res.set("Cache-Control", "no-cache, no-transform");
      }

      sendLine({ piece });
    }

    if (!res.headersSent)
      throw new Error("Model returned an empty translation");

    sendLine({ done: true });
    res.end();
  } catch (error) {
    console.error("Translation failed:", error?.status, error?.message);

    // Once the first piece is sent, it's too late to change the status to 502
    if (res.headersSent) {
      sendLine(TRANSLATION_FAILED);
      res.end();
    } else {
      res.status(502).json(TRANSLATION_FAILED);
    }
  }
});

// Express calls this when something above fails, such as express.json() on a
// broken body. It knows this is an error handler because it takes 4 arguments,
// so keep "next". Without this, Express would answer with an HTML page.
app.use("/api", (error, req, res, next) => {
  // Too late to send a different answer, so let Express close the connection
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error.type === "entity.too.large") {
    res.status(413).json({
      code: "BODY_TOO_LARGE",
      error: "That's too much text to send at once",
    });
    return;
  }

  // Other 4xx errors mean the request itself was wrong
  if (error.status >= 400 && error.status < 500) {
    res.status(error.status).json({
      code: "INVALID_REQUEST",
      error: "The request couldn't be read",
    });
    return;
  }

  console.error("Unexpected error:", error);
  res.status(500).json({
    code: "SERVER_ERROR",
    error: "Something went wrong. Please try again.",
  });
});

app.listen(PORT, (error) => {
  if (error) throw error;
  console.log(`Server listening on port ${PORT}`);
});
