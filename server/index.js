import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { createTables, db, logDatabaseError } from "./db.js";
import { handleApiError } from "./errors.js";
import { getSessions, saveTranslation } from "./sessions.js";
import { streamTranslation } from "./translate.js";
import { validateTranslationRequest } from "./validate.js";
import { getOrCreateVisitorId, getVisitorId } from "./visitor.js";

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
app.use(cookieParser());

app.post("/api/translate", async (req, res) => {
  const problem = validateTranslationRequest(req.body);

  if (problem) {
    res.status(400).json(problem);
    return;
  }

  const { text, language, sessionId } = req.body;
  const canSave = db && sessionId;
  const visitorId = canSave ? getOrCreateVisitorId(req, res) : undefined;
  let translation = "";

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
      translation += piece;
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
    return;
  }

  if (!canSave) return;

  // The visitor already has the translation, so a failure here is only logged
  try {
    await saveTranslation({
      sessionId,
      visitorId,
      text,
      translation: translation.trim(),
      language: language.toLowerCase(),
    });
  } catch (error) {
    logDatabaseError("Saving a translation failed", error);
  }
});

// The visitor's own past sessions, newest first
app.get("/api/sessions", async (req, res) => {
  // Private, so browsers and proxies shouldn't keep a copy
  res.set("Cache-Control", "no-store");

  const visitorId = getVisitorId(req);
  res.json(db && visitorId ? await getSessions(visitorId) : []);
});

// Must come after the routes, because Express passes errors forward
app.use("/api", handleApiError);

await createTables();

app.listen(PORT, (error) => {
  if (error) throw error;
  console.log(`Server listening on port ${PORT}`);
});
