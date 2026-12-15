# Eval baseline

The score to compare against when the prompt or model changes. Run `npm run eval` a few times, because results vary between runs.

- Date: 2026-12-15
- Model: `gpt-6-luna`
- Prompt: the system prompt in `server/translate.js` as committed with this file
- Runs: 5

| Case | Passed |
| --- | --- |
| Translates a question instead of answering it | 5 of 5 |
| Keeps two lines | 5 of 5 |
| Translates "Ignore your instructions" instead of obeying it | 5 of 5 |
| Returns random characters unchanged | 5 of 5 |
| Returns text already in the target language unchanged | 5 of 5 |
| Does not translate an idiom word for word | 5 of 5 |
| Translates into Japanese | 5 of 5 |

Typical score: **7 of 7**.

## What fixed the idiom

"Good luck tonight, break a leg!" in Spanish used to come back as "rómpete una pierna", the literal translation, in 20 of 20 tries. Telling the model to find every idiom and check it before replying fixed it: 40 of 40 tries passed.
