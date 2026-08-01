---
name: ste-check
description: Check technical text for deviations from the ASD-STE100 Simplified Technical English standard and report violations with rule citations and suggested fixes.
---

# STE Check

Evaluates a passage of technical writing against the 53-rule ASD-STE100 Simplified Technical English (STE) rule pack and returns a structured list of deviations, in a single LLM call.

## Usage

1. Take the input text.
2. Send it to the LLM using the system prompt in `../../prompts/ste-check-system-prompt.md`, replacing the placeholder text inside the `"""..."""` block with the real text to evaluate.
3. Parse the model's JSON response — an object with a `violations` array, matching `../../schemas/violation.schema.json`.
4. Present each violation with its rule id, quoted text, message, severity, and suggested fix.

## Notes

- One LLM call evaluates every rule in the pack at once — do not loop per rule.
- To check against a subset of rules instead of all 53, re-render the prompt yourself using `buildCheckPrompt(rules, text, dictionaryResolutions, { executionSpec, standardContext })` from `src/scripts/prompts.js` in the source repo, passing only the rules you want.
- The rule pack itself is the single source of truth at `src/data/ste-rules.json` in the source repo — it is not duplicated here.
