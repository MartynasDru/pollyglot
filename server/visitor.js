import { randomUUID } from "node:crypto";
import { isUuid } from "./validate.js";

const COOKIE = "visitorId";
const ONE_YEAR = 365 * 24 * 60 * 60 * 1000;

// There are no accounts, so a random ID in a cookie tells visitors apart
export function getVisitorId(req) {
  const id = req.cookies[COOKIE];
  return isUuid(id) ? id : undefined;
}

// Must be called before the response starts, because cookies are sent first
export function getOrCreateVisitorId(req, res) {
  const id = getVisitorId(req) ?? randomUUID();

  res.cookie(COOKIE, id, {
    maxAge: ONE_YEAR,
    httpOnly: true,
    sameSite: "lax",
    // Local development uses HTTP
    secure: req.secure,
  });

  return id;
}
