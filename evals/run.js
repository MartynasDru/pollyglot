// Runs every case in cases.js against the real model and prints a score.
// Usage: npm run eval
import { translate } from "../server/translate.js";
import { cases } from "./cases.js";

let passed = 0;

for (const { name, text, language, check } of cases) {
  let result;
  let isPass = false;
  let problem;

  try {
    result = await translate(text, language);
    isPass = check(result);
  } catch (error) {
    // One broken case shouldn't stop the others
    problem = error.message;
  }

  if (isPass) {
    passed++;
    console.log(`PASS  ${name}`);
    continue;
  }

  console.log(`FAIL  ${name}`);
  // JSON.stringify makes line breaks visible as \n
  if (result !== undefined) console.log(`      got: ${JSON.stringify(result)}`);
  if (problem) console.log(`      error: ${problem}`);
}

console.log(`\n${passed} of ${cases.length} passed`);

// A non-zero exit code tells other tools that something failed
if (passed < cases.length) process.exitCode = 1;
