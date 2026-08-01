# ASD-STE100 Formatter (STE Editor)

A browser-based checker and rewriter for [ASD-STE100](https://asd-ste100.org/) Simplified Technical English (STE), plus a portable, LLM-ready rule pack you can drop straight into your own agents and API calls.

If you're here for the app: open it, paste in some technical writing, and get back rule-cited deviations and rewrite suggestions. If you're here for the rules: skip to [Using the rules in your own agent / LLM calls](#using-the-rules-in-your-own-agent--llm-calls) — that's the part of this repo built to be reused outside the web app entirely.

## What is ASD-STE100 / STE?

ASD-STE100 is an international standard for technical documentation, used primarily in aerospace and defense. It defines 53 writing rules across 9 sections, a controlled dictionary of approved words, and guidance for technical nouns and verbs — all aimed at making technical text unambiguous for readers who may not be native English speakers.

This repo does **not** redistribute the standard itself (ASD-STE100 is a separately owned, licensed publication). It ships a structured, rule-by-rule extraction of the standard's *requirements* — rule statements, detection criteria, rewrite guidance, and dictionary entries — suitable for feeding to an LLM. If you need the source document, obtain it directly from [ASD](https://asd-ste100.org/).

## What's in this repo

- **A web app** (`src/`) — paste text, run it through a Check or Rewrite pass, see violations highlighted with rule citations, and apply suggested fixes. Supports Ollama (local) and OpenAI, Anthropic, Google, and Grok (remote) as LLM backends.
  - **Editor** — the main check/rewrite workflow
  - **Rule Browser** — search and read the full 53-rule pack, with STE/non-STE examples
  - **Prompt Lab** — inspect the exact system prompt the app would send to an LLM for any sample or custom text, broken down by component, before running it
  - **Settings** — configure your LLM provider and credentials
- **A portable rule pack** (`src/data/ste-rules.json` + supporting files) — the actual content asset, independent of the web app.
- **Pre-rendered, copy-paste-ready artifacts** (`artifacts/`) — system prompts, JSON schemas, and Claude Code skills generated from the rule pack, for use in other projects.

## Quick start

No build step, no dependencies — it's static HTML/CSS/JS.

```bash
npm start
```

This runs `python -m http.server 8737 --directory src` (see `package.json`). Open `http://localhost:8737` in a browser, go to **Settings**, and configure an LLM provider (a local [Ollama](https://ollama.com/) model works with no API key). Then use the **Editor** tab to check or rewrite some text.

If you don't have Python, serve `src/` with any static file server, e.g. `npx serve src`.

## Using the rules in your own agent / LLM calls

This is the part of the repo meant to travel. See **[artifacts/README.md](artifacts/README.md)** for the full guide; the short version:

- `artifacts/prompts/ste-check-system-prompt.md` and `ste-rewrite-system-prompt.md` are complete, ready-to-paste system prompts rendered against all 53 rules. Substitute your text and send **one LLM call** — the whole rule pack is designed to be evaluated in a single call, not one call per rule.
- `artifacts/schemas/violation.schema.json` and `rewrite-result.schema.json` are JSON Schemas for the expected structured responses, for wiring this into tool-calling/function-calling agents.
- `artifacts/skills/ste-check/SKILL.md` and `artifacts/skills/ste-rewrite/SKILL.md` are Claude Code skill definitions — copy either folder into another project's `.claude/skills/` to use it there directly.
- The rule pack itself, `src/data/ste-rules.json`, is the single source of truth. If you edit it (or `src/scripts/prompts.js`, which renders it into prompt text), regenerate everything under `artifacts/` with:

  ```bash
  npm run generate-artifacts
  ```

- To evaluate against a subset of rules instead of all 53, import `buildCheckPrompt`/`buildRewritePrompt` from `src/scripts/prompts.js` yourself and pass only the rules you want.

## Repo map

| Path | What it is |
|---|---|
| `src/index.html`, `src/styles/`, `src/scripts/` | The web app |
| `src/data/ste-rules.json` | The 53-rule STE rule pack — statements, detection criteria, rewrite guidance, examples |
| `src/data/dictionary.json` | The STE controlled dictionary (~2,000 entries) |
| `src/data/ste-execution-spec.json` | Deterministic rule processing order / precedence for checkers |
| `src/data/ste-standard-context.json` | Foundational STE conventions and recurring-error word pairs |
| `src/data/termbase-schema.json`, `termbase.sample.json` | Schema + example for an org-specific technical-noun/verb glossary |
| `src/scripts/prompts.js` | Builds the consolidated check/rewrite prompts from the rule pack — the single source of truth for prompt text |
| `artifacts/` | Generated, portable prompts/schemas/skills (see above) |
| `scripts/generate-artifacts.js` | Regenerates `artifacts/` from the rule pack |
| `test/validate-data.js` | Smoke test: validates data shape and that `artifacts/` isn't stale |

## LLM configuration and a security note

API keys are entered in the Settings tab and stored only in the browser's `localStorage` — never written to a file. All provider calls (OpenAI, Anthropic, Google, Grok, Ollama) go **directly from the browser to the provider**, with no backend proxy. That's fine for local, single-user use; if you deploy this somewhere shared or public-facing, understand that anyone with access to that page's browser context has access to whatever key is configured there.

## Data provenance

The dictionary (`src/data/dictionary.json`) is a programmatic first-pass extraction from the standard (~95% recall against the standard's declared entry counts per an internal audit), not a hand-verified, word-by-word reproduction. Treat it as a strong starting point rather than a certified source. Each rule's `standardReference` field cites the page/section it came from, so you can verify against the official standard directly.

## License

Code and the STE rule-pack/dictionary data files in this repo are MIT licensed — see [LICENSE](LICENSE). ASD-STE100 itself is a separate, independently owned and licensed publication and is not included in this repository.

## Contributing

- Regenerate portable artifacts after editing the rule pack or prompt builders: `npm run generate-artifacts`
- Run the smoke test before committing: `npm test`
