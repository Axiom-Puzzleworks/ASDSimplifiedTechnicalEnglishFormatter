#!/usr/bin/env node
// Plain-Node smoke test, no dependencies.
// 1. Validates the shape of the data files in src/data/.
// 2. Confirms artifacts/prompts/*.md are not stale relative to
//    src/data/ste-rules.json + src/scripts/prompts.js (the same inputs
//    scripts/generate-artifacts.js renders them from).
//
// Usage: node test/validate-data.js

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'src', 'data');

let failures = 0;

function fail(message) {
  console.error('FAIL:', message);
  failures += 1;
}

function ok(message) {
  console.log('OK:', message);
}

function readJson(relPath) {
  const fullPath = path.join(dataDir, relPath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

// --- 1. All data files parse as valid JSON ---

const dataFiles = [
  'ste-rules.json',
  'dictionary.json',
  'ste-execution-spec.json',
  'ste-standard-context.json',
  'termbase-schema.json',
  'termbase.sample.json',
];

const parsed = {};
for (const file of dataFiles) {
  try {
    parsed[file] = readJson(file);
    ok(`${file} parses as valid JSON`);
  } catch (err) {
    fail(`${file} failed to parse: ${err.message}`);
  }
}

// --- 2. ste-rules.json shape ---

if (parsed['ste-rules.json']) {
  const { rules } = parsed['ste-rules.json'];
  if (!Array.isArray(rules) || rules.length === 0) {
    fail('ste-rules.json: "rules" is missing or empty');
  } else {
    const requiredFields = ['id', 'section', 'category', 'title', 'standardReference'];
    let badRule = null;
    for (const rule of rules) {
      const hasStatement = rule.statement || rule.description;
      const missing = requiredFields.filter((f) => rule[f] === undefined) .concat(hasStatement ? [] : ['statement/description']);
      if (missing.length) {
        badRule = { id: rule.id, missing };
        break;
      }
    }
    if (badRule) {
      fail(`ste-rules.json: rule ${badRule.id || '(no id)'} missing field(s): ${badRule.missing.join(', ')}`);
    } else {
      ok(`ste-rules.json: all ${rules.length} rules have the required shape`);
    }
  }
}

// --- 3. dictionary.json shape ---

if (parsed['dictionary.json']) {
  const { entries } = parsed['dictionary.json'];
  if (!Array.isArray(entries) || entries.length === 0) {
    fail('dictionary.json: "entries" is missing or empty');
  } else {
    const badEntry = entries.find((e) => !e.lemma || !e.approvalStatus);
    if (badEntry) {
      fail(`dictionary.json: entry missing "lemma" or "approvalStatus": ${JSON.stringify(badEntry).slice(0, 120)}`);
    } else {
      ok(`dictionary.json: all ${entries.length} entries have "lemma" and "approvalStatus"`);
    }
  }
}

// --- 4. artifacts/ freshness check ---

if (parsed['ste-rules.json'] && parsed['ste-execution-spec.json'] && parsed['ste-standard-context.json']) {
  try {
    const { buildCheckPrompt, buildRewritePrompt } = require('../src/scripts/prompts.js');
    const { rules } = parsed['ste-rules.json'];
    const context = {
      executionSpec: parsed['ste-execution-spec.json'],
      standardContext: parsed['ste-standard-context.json'],
    };
    const TEXT_PLACEHOLDER = '<PASTE THE TEXT TO EVALUATE HERE>';

    const expectedCheck = `${buildCheckPrompt(rules, TEXT_PLACEHOLDER, [], context)}\n`;
    const expectedRewrite = `${buildRewritePrompt(rules, TEXT_PLACEHOLDER, [], context)}\n`;

    const actualCheck = fs.readFileSync(path.join(root, 'artifacts', 'prompts', 'ste-check-system-prompt.md'), 'utf8');
    const actualRewrite = fs.readFileSync(path.join(root, 'artifacts', 'prompts', 'ste-rewrite-system-prompt.md'), 'utf8');

    if (actualCheck !== expectedCheck) {
      fail('artifacts/prompts/ste-check-system-prompt.md is stale — run "node scripts/generate-artifacts.js"');
    } else {
      ok('artifacts/prompts/ste-check-system-prompt.md is up to date');
    }

    if (actualRewrite !== expectedRewrite) {
      fail('artifacts/prompts/ste-rewrite-system-prompt.md is stale — run "node scripts/generate-artifacts.js"');
    } else {
      ok('artifacts/prompts/ste-rewrite-system-prompt.md is up to date');
    }
  } catch (err) {
    fail(`artifacts freshness check errored: ${err.message}`);
  }
}

// --- Summary ---

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
} else {
  console.log('\nAll checks passed.');
}
