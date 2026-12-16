# PollyGlot

A chat-style app that translates your text into French, Spanish or Japanese with AI.

**[Try it live](https://pollyglot-m7om.onrender.com)**. It runs on a free plan, so the first visit can take about a minute to load.

<img src="docs/screenshot.png" alt="PollyGlot translating two English sentences into Spanish and Japanese" width="380">

## Features

- Translates the meaning, not word for word, so idioms sound natural
- Keeps line breaks and formatting
- Shows clear error messages, with a button to try again
- Keeps the API key on the server, never in the browser
- Limits text length and requests per visitor, so strangers can't run up a big bill

## Built with

- **Front end:** React, TypeScript, Vite
- **Server:** Node.js, Express
- **Database:** PostgreSQL (staging only for now)
- **AI:** OpenAI API
- **Hosting:** Render

## Run it locally

You need [Node.js](https://nodejs.org) (the version in `.node-version`) and an [OpenAI API key](https://platform.openai.com/api-keys).

1. Download the project and install its packages:

   ```
   git clone https://github.com/MartynasDru/pollyglot.git
   cd pollyglot
   npm install
   ```

2. Copy `.env.example` to a new file called `.env`, and add your key after `AI_KEY=`. Git ignores `.env`, so your key stays on your computer.

   `DATABASE_URL` is optional. With a Postgres database, the app saves translations and logs your past sessions to the browser console. Without one, it still translates.

3. Start the app:

   ```
   npm run dev
   ```

4. Open http://localhost:5173.

## Deployment

1. Open a pull request to `main`. Render creates a temporary test site for it and updates it on every push.
2. Test the change there. The link is **View deployment** on the pull request.
3. Merge. Render deploys `main` to the live site and deletes the test site.

Test sites copy their settings from the `pollyglot-staging` service on Render, and they all share one test database.

That database is on Render's free plan. It expires 30 days after it's created, and Render deletes its data 14 days later.

## Evals

Evals are repeatable tests for an AI model's answers. They show whether a change to the prompt or model makes translations better or worse.

`npm run eval` sends seven cases to the real model and prints a score. They cover idioms, line breaks, questions, random characters and text that tries to give the model new instructions. The latest results are in [evals/baseline.md](evals/baseline.md).

They already caught a real problem. The prompt said to translate idioms naturally, but "Good luck tonight, break a leg!" came back word for word in Spanish, 20 times out of 20. After the prompt told the model to check for idioms before replying, it got 40 out of 40 right.
