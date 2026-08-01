---
name: ste-rewrite
description: Rewrite technical text to comply with the ASD-STE100 Simplified Technical English standard, returning the rewritten text and a rule-by-rule change log.
---

# STE Rewrite

Rewrites a passage of technical writing so it complies with the 53-rule ASD-STE100 Simplified Technical English (STE) rule pack, in a single LLM call.

## Usage

1. Take the input text.
2. Send it to the LLM using the system prompt in `../../prompts/ste-rewrite-system-prompt.md`, replacing the placeholder text inside the `"""..."""` block with the real text to rewrite.
3. Parse the model's JSON response — an object with `rewrittenText` and a `changeLog` array, matching `../../schemas/rewrite-result.schema.json`.
4. Present the rewritten text, and optionally the change log so the reader can see which rule justified each edit.

## Notes

- One LLM call rewrites the full text against every rule in the pack at once — do not loop per rule.
- To rewrite against a subset of rules instead of all 53, re-render the prompt yourself using `buildRewritePrompt(rules, text, dictionaryResolutions, { executionSpec, standardContext })` from `src/scripts/prompts.js` in the source repo, passing only the rules you want.
- The rule pack itself is the single source of truth at `src/data/ste-rules.json` in the source repo — it is not duplicated here.
