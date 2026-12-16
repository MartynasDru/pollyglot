import { readFile } from "node:fs/promises";
import pg from "pg";

// A pool keeps a few connections open and reuses them. It's null without
// DATABASE_URL, and then the app works but doesn't save anything.
export const db = process.env.DATABASE_URL
  ? new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 5_000,
    })
  : null;

// Without this, losing an unused connection would crash the server
db?.on("error", (error) => logDatabaseError("Connection lost", error));

export async function createTables() {
  if (!db) return;

  try {
    const schema = new URL("./schema.sql", import.meta.url);
    await db.query(await readFile(schema, "utf8"));
  } catch (error) {
    logDatabaseError("Creating tables failed", error);
  }
}

// Leaves out the rest of the error, which can contain visitors' texts
export function logDatabaseError(what, error) {
  console.error(`Database: ${what}:`, error.code, error.message);
}
