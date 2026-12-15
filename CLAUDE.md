# PollyGlot
AI translation app.
React + TypeScript (Vite) front end, Express server in server.js.

## Conventions
- Tasks are GitHub issues. ID format: POLLY-N (N = issue number).
- Branches: <type>/POLLY-N-short-name
  (types: feat, fix, chore, refactor, docs, test)
- Commits: Conventional Commits,
  "type: short lowercase description [POLLY-N]"
- One branch + PR per issue. PR description has "Closes #N".
  Squash merge.
- Never commit to main directly, except small docs/config changes
  with no issue. Never commit unless asked.
- Never commit secrets. The API key lives only in .env (gitignored).
