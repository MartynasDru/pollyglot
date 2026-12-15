import express from "express";

const app = express();

app.use(express.json());

app.post("/api/translate", (req, res) => {
  const { text, language } = req.body || {};

  if (!text) {
    res.status(400).json({
      code: "TEXT_MISSING",
      error: "Please provide text to translate",
    });
    return;
  }

  if (
    !language ||
    typeof language !== "string" ||
    !["spanish", "french", "japanese"].includes(language.toLowerCase())
  ) {
    res.status(400).json({
      code: "INVALID_LANGUAGE",
      error: "Language must be one of: french, spanish, japanese",
    });
    return;
  }

  res.json({ translation: "[fake] " + text });
});

app.listen(3000, (error) => {
  if (error) throw error;
  console.log("Server listening on http://localhost:3000");
});
