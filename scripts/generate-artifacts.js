#!/usr/bin/env node
// Regenerates the portable artifacts/ directory from src/data/ste-rules.json
// and src/scripts/prompts.js. Plain Node, no dependencies.
//
// Usage: node scripts/generate-artifacts.js

const fs = require('fs');
const path = require('path');
const { buildCheckPrompt, buildRewritePrompt } = require('../src/scripts/prompts.js');

const root = path.resolve(__dirname, '..');
const rulesPath = path.join(root, 'src', 'data', 'ste-rules.json');
const executionSpecPath = path.join(root, 'src', 'data', 'ste-execution-spec.json');
const standardContextPath = path.join(root, 'src', 'data', 'ste-standard-context.json');
const artifactsDir = path.join(root, 'artifacts');

const { rules } = JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
const executionSpec = JSON.parse(fs.readFileSync(executionSpecPath, 'utf8'));
const standardContext = JSON.parse(fs.readFileSync(standardContextPath, 'utf8'));
const context = { executionSpec, standardContext };

function write(relPath, content) {
  const fullPath = path.join(artifactsDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
  console.log('wrote', path.relative(root, fullPath));
}

// --- Prompts ---

const TEXT_PLACEHOLDER = '<PASTE THE TEXT TO EVALUATE HERE>';

write('prompts/ste-check-system-prompt.md', `${buildCheckPrompt(rules, TEXT_PLACEHOLDER, [], context)}\n`);
write('prompts/ste-rewrite-system-prompt.md', `${buildRewritePrompt(rules, TEXT_PLACEHOLDER, [], context)}\n`);

// --- Skills ---

write(
  'skills/ste-check/SKILL.md',
  `---
name: ste-check
description: Check technical text for deviations from the ASD-STE100 Simplified Technical English standard and report violations with rule citations and suggested fixes.
---

# STE Check

Evaluates a passage of technical writing against the ${rules.length}-rule ASD-STE100 Simplified Technical English (STE) rule pack and returns a structured list of deviations, in a single LLM call.

## Usage

1. Take the input text.
2. Send it to the LLM using the system prompt in \`../../prompts/ste-check-system-prompt.md\`, replacing the placeholder text inside the \`"""..."""\` block with the real text to evaluate.
3. Parse the model's JSON response — an object with a \`violations\` array, matching \`../../schemas/violation.schema.json\`.
4. Present each violation with its rule id, quoted text, message, severity, and suggested fix.

## Notes

- One LLM call evaluates every rule in the pack at once — do not loop per rule.
- To check against a subset of rules instead of all ${rules.length}, re-render the prompt yourself using \`buildCheckPrompt(rules, text, dictionaryResolutions, { executionSpec, standardContext })\` from \`src/scripts/prompts.js\` in the source repo, passing only the rules you want.
- The rule pack itself is the single source of truth at \`src/data/ste-rules.json\` in the source repo — it is not duplicated here.
`
);

write(
  'skills/ste-rewrite/SKILL.md',
  `---
name: ste-rewrite
description: Rewrite technical text to comply with the ASD-STE100 Simplified Technical English standard, returning the rewritten text and a rule-by-rule change log.
---

# STE Rewrite

Rewrites a passage of technical writing so it complies with the ${rules.length}-rule ASD-STE100 Simplified Technical English (STE) rule pack, in a single LLM call.

## Usage

1. Take the input text.
2. Send it to the LLM using the system prompt in \`../../prompts/ste-rewrite-system-prompt.md\`, replacing the placeholder text inside the \`"""..."""\` block with the real text to rewrite.
3. Parse the model's JSON response — an object with \`rewrittenText\` and a \`changeLog\` array, matching \`../../schemas/rewrite-result.schema.json\`.
4. Present the rewritten text, and optionally the change log so the reader can see which rule justified each edit.

## Notes

- One LLM call rewrites the full text against every rule in the pack at once — do not loop per rule.
- To rewrite against a subset of rules instead of all ${rules.length}, re-render the prompt yourself using \`buildRewritePrompt(rules, text, dictionaryResolutions, { executionSpec, standardContext })\` from \`src/scripts/prompts.js\` in the source repo, passing only the rules you want.
- The rule pack itself is the single source of truth at \`src/data/ste-rules.json\` in the source repo — it is not duplicated here.
`
);

// --- JSON Schemas ---

write(
  'schemas/violation.schema.json',
  `${JSON.stringify(
    {
      $schema: 'http://json-schema.org/draft-07/schema#',
      title: 'STE Check Result',
      type: 'object',
      properties: {
        violations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              ruleId: { type: 'string', description: "ID of the violated rule, e.g. '1.1'" },
              quote: { type: 'string', description: 'Exact verbatim substring copied from the evaluated text' },
              message: { type: 'string', description: 'Specific explanation of the deviation' },
              severity: { type: 'string', enum: ['error', 'warning', 'info'] },
              suggestedFix: { type: ['string', 'null'], description: 'A compliant replacement for the quoted text' },
            },
            required: ['ruleId', 'quote', 'message', 'severity'],
            additionalProperties: false,
          },
        },
      },
      required: ['violations'],
      additionalProperties: false,
    },
    null,
    2
  )}\n`
);

write(
  'schemas/rewrite-result.schema.json',
  `${JSON.stringify(
    {
      $schema: 'http://json-schema.org/draft-07/schema#',
      title: 'STE Rewrite Result',
      type: 'object',
      properties: {
        rewrittenText: { type: 'string', description: 'The full input text, rewritten to comply with every listed rule' },
        changeLog: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              ruleId: { type: 'string', description: "ID of the rule that justified this change, e.g. '1.1'" },
              original: { type: 'string', description: 'The original snippet before the change' },
              revised: { type: 'string', description: 'The revised snippet after the change' },
              reason: { type: 'string', description: 'Why this change was made' },
            },
            required: ['ruleId', 'original', 'revised', 'reason'],
            additionalProperties: false,
          },
        },
      },
      required: ['rewrittenText', 'changeLog'],
      additionalProperties: false,
    },
    null,
    2
  )}\n`
);

// --- README ---

write(
  'README.md',
  `# STE Artifacts

Portable, reusable outputs of the STE Editor rule pack, generated from [\`src/data/ste-rules.json\`](../src/data/ste-rules.json) and [\`src/scripts/prompts.js\`](../src/scripts/prompts.js). These are usable outside the web app in any agent workflow: Claude Code skills, other LLM tool-calling agents, or plain API scripts.

## What's here

- **\`prompts/ste-check-system-prompt.md\`** — the full consolidated compliance-check system prompt, rendered against all ${rules.length} rules. Paste it as a system prompt, substitute your text for the placeholder inside the \`"""..."""\` block, and parse the JSON response against \`schemas/violation.schema.json\`.
- **\`prompts/ste-rewrite-system-prompt.md\`** — same, for the rewrite prompt. Parse against \`schemas/rewrite-result.schema.json\`.
- **\`skills/ste-check/SKILL.md\`**, **\`skills/ste-rewrite/SKILL.md\`** — Claude Code skill definitions wrapping the two prompts. Copy either folder into another project's \`.claude/skills/\` directory to use it there.
- **\`schemas/violation.schema.json\`**, **\`schemas/rewrite-result.schema.json\`** — JSON Schema for the two structured LLM outputs, for wiring this into function/tool-calling agents.

## The rule pack is not duplicated here

The rule pack itself lives at [\`../src/data/ste-rules.json\`](../src/data/ste-rules.json) and is the single source of truth. Every file in this directory is *generated* from it — do not hand-edit anything in \`artifacts/\`.

## Regenerating

After editing \`ste-rules.json\` or \`prompts.js\`, regenerate everything in this directory with:

\`\`\`bash
node scripts/generate-artifacts.js
\`\`\`

Plain Node, no dependencies.

## Using this rule pack in another project

1. Copy \`src/data/ste-rules.json\` (the rule pack) and \`src/scripts/prompts.js\` (the prompt builders) into the target project, or just use the pre-rendered prompts in \`prompts/*.md\` directly if you don't need to change which rules are included.
2. Send the assembled prompt to your LLM of choice as a **single call** — the whole point of this design is one call for compliance checking and one for rewriting, not one call per rule.
3. Parse the JSON response per the schemas in \`schemas/\`.
4. For a Claude Code project specifically, copy \`skills/ste-check/\` and/or \`skills/ste-rewrite/\` into \`.claude/skills/\`.
`
);
