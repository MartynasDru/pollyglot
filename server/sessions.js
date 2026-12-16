import { db } from "./db.js";

const MAX_SESSIONS = 20;

export async function saveTranslation({
  sessionId,
  visitorId,
  text,
  translation,
  language,
}) {
  await db.query(
    `INSERT INTO sessions (id, visitor_id) VALUES ($1, $2)
     ON CONFLICT (id) DO NOTHING`,
    [sessionId, visitorId],
  );

  // Adds nothing if the session belongs to another visitor
  await db.query(
    `INSERT INTO translations (session_id, source_text, translated_text, language)
     SELECT id, $3, $4, $5 FROM sessions WHERE id = $1 AND visitor_id = $2`,
    [sessionId, visitorId, text, translation, language],
  );
}

export async function getSessions(visitorId) {
  const { rows } = await db.query(
    `SELECT
       sessions.id,
       sessions.created_at AS "createdAt",
       json_agg(
         json_build_object(
           'text', source_text,
           'translation', translated_text,
           'language', language
         ) ORDER BY translations.id
       ) AS translations
     FROM sessions
     JOIN translations ON translations.session_id = sessions.id
     WHERE visitor_id = $1
     GROUP BY sessions.id
     ORDER BY sessions.created_at DESC
     LIMIT $2`,
    [visitorId, MAX_SESSIONS],
  );

  return rows;
}
