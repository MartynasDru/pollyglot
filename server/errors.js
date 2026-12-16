// Express calls this when a route or middleware fails, such as express.json() on a
// broken body. It knows this is an error handler because it takes 4 arguments,
// so keep "next". Without this, Express would answer with an HTML page.
export function handleApiError(error, req, res, next) {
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
}
