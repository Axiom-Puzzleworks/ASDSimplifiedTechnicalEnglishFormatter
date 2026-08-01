# STE Artifacts

Portable, reusable outputs of the STE Editor rule pack, generated from [`src/data/ste-rules.json`](../src/data/ste-rules.json) and [`src/scripts/prompts.js`](../src/scripts/prompts.js). These are usable outside the web app in any agent workflow: Claude Code skills, other LLM tool-calling agents, or plain API scripts.

## What's here

- **`prompts/ste-check-system-prompt.md`** — the full consolidated compliance-check system prompt, rendered against all 53 rules. Paste it as a system prompt, substitute your text for the placeholder inside the `"""..."""` block, and parse the JSON response against `schemas/violation.schema.json`.
- **`prompts/ste-rewrite-system-prompt.md`** — same, for the rewrite prompt. Parse against `schemas/rewrite-result.schema.json`.
- **`skills/ste-check/SKILL.md`**, **`skills/ste-rewrite/SKILL.md`** — Claude Code skill definitions wrapping the two prompts. Copy either folder into another project's `.claude/skills/` directory to use it there.
- **`schemas/violation.schema.json`**, **`schemas/rewrite-result.schema.json`** — JSON Schema for the two structured LLM outputs, for wiring this into function/tool-calling agents.

## The rule pack is not duplicated here

The rule pack itself lives at [`../src/data/ste-rules.json`](../src/data/ste-rules.json) and is the single source of truth. Every file in this directory is *generated* from it — do not hand-edit anything in `artifacts/`.

## Regenerating

After editing `ste-rules.json` or `prompts.js`, regenerate everything in this directory with:

```bash
node scripts/generate-artifacts.js
```

Plain Node, no dependencies.

## Using this rule pack in another project

1. Copy `src/data/ste-rules.json` (the rule pack) and `src/scripts/prompts.js` (the prompt builders) into the target project, or just use the pre-rendered prompts in `prompts/*.md` directly if you don't need to change which rules are included.
2. Send the assembled prompt to your LLM of choice as a **single call** — the whole point of this design is one call for compliance checking and one for rewriting, not one call per rule.
3. Parse the JSON response per the schemas in `schemas/`.
4. For a Claude Code project specifically, copy `skills/ste-check/` and/or `skills/ste-rewrite/` into `.claude/skills/`.
