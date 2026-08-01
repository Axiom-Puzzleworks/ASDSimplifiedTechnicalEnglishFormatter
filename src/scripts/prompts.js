// STE consolidated prompt builders.
//
// Every rule in the rule pack is written as a self-contained spec (statement,
// detection criteria, rewrite guidance). These functions render a subset of
// rules into a single system prompt so ONE LLM call can check or rewrite
// text against many rules at once, instead of one call per rule.
//
// This module is the single place prompt text is authored: the live app and
// the exported artifacts (artifacts/prompts/*.md, artifacts/skills/*/SKILL.md)
// both render from these same functions.

/**
 * Render a compact catalogue of rules for embedding in a prompt.
 * @param {Array<object>} rules
 * @param {'check'|'rewrite'} mode - which fields to include
 * @returns {string}
 */
function buildRuleCatalogue(rules, mode) {
  return rules
    .map((rule) => {
      // Rules not yet migrated to the new schema fall back to their legacy `description` field.
      const statement = rule.statement || rule.description || '';
      const severity = rule.checkerPolicy?.severity || 'warning';

      const lines = [`### Rule ${rule.id} — ${rule.title} (default severity: ${severity})`];
      lines.push(`Statement: ${statement}`);

      if (mode === 'check') {
        if (rule.detection?.criteria?.length) {
          lines.push('Detection criteria:');
          rule.detection.criteria.forEach((c) => lines.push(`- ${c}`));
        }
        if (rule.detection?.nonViolationNotes?.length) {
          lines.push('Do NOT flag (non-violations):');
          rule.detection.nonViolationNotes.forEach((n) => lines.push(`- ${n}`));
        }
      } else {
        if (rule.rewrite?.guidance) {
          lines.push(`Rewrite guidance: ${rule.rewrite.guidance}`);
        }
        if (rule.rewrite?.constraints?.length) {
          lines.push('Rewrite constraints:');
          rule.rewrite.constraints.forEach((c) => lines.push(`- ${c}`));
        }
      }

      if (rule.examples?.length) {
        const ex = rule.examples[0];
        lines.push(`Example — Non-STE: "${ex.nonSte}" -> STE: "${ex.ste}"`);
      }

      return lines.join('\n');
    })
    .join('\n\n');
}

// Rules whose compliance decision depends on the controlled dictionary
// (see ste-rules.json dependencyNotes / F-01). For these, dictionary lookup
// results for the words actually in the input text are ground truth and
// take precedence over the LLM's own judgment of whether a word "sounds"
// approved.
const DICTIONARY_DEPENDENT_RULE_IDS = new Set([
  '1.1', '1.2', '1.3', '1.4', '1.14', '3.1', '3.3', '3.7', '9.1', '9.2', '9.3',
]);

/**
 * Render dictionary lookup results (from dictionary-lookup.js `resolve()`)
 * into a compact block for prompt injection. Only words actually present in
 * the input text are included -- never the full dictionary.
 * @param {Array<{word: string, entries: object[]}>} resolutions
 * @returns {string}
 */
function buildDictionaryLookupBlock(resolutions) {
  if (!resolutions || resolutions.length === 0) return '';
  const lines = ['DICTIONARY LOOKUP RESULTS (ground truth -- use this instead of guessing whether a word is approved):'];
  resolutions.forEach(({ word, entries }) => {
    entries.forEach((e) => {
      const status = e.approvalStatus === 'approved' ? 'APPROVED' : 'NOT APPROVED';
      const detail = e.approvalStatus === 'approved'
        ? (e.approvedMeanings || []).join('; ')
        : `alternatives: ${(e.approvedAlternatives || []).join(', ')}`;
      lines.push(`- "${word}" -> ${e.lemma} (${e.partOfSpeech}): ${status}${detail ? ' -- ' + detail : ''}`);
    });
  });
  lines.push('A word from TEXT that does NOT appear above is absent from the dictionary -- resolve it as a technical noun/verb (rules 1.5/1.12) or via the termbase, not as a guessed dictionary match.');
  return lines.join('\n');
}

/**
 * Render the deterministic processing pipeline and any cross-rule precedence
 * entries relevant to the selected rules, from ste-execution-spec.json. This
 * is checker-policy content (not part of the standard itself) that exists so
 * an LLM resolves ambiguous, multi-rule-matching text the same way every time.
 * @param {object} [executionSpec] - parsed ste-execution-spec.json
 * @param {Array<object>} rules - the selected rule objects (used to filter precedence entries)
 * @returns {string}
 */
function buildExecutionSpecBlock(executionSpec, rules) {
  if (!executionSpec) return '';
  const selectedIds = new Set(rules.map((r) => r.id));
  const lines = ['PROCESSING METHODOLOGY (apply in this order before judging any rule below):'];
  (executionSpec.pipeline || []).forEach((step) => {
    lines.push(`${step.step}. ${step.name} -- ${step.description}`);
  });

  const relevantPrecedence = (executionSpec.crossRulePrecedence || []).filter((entry) => {
    const mentioned = entry.conflict.match(/\d+\.\d+/g) || [];
    return mentioned.some((id) => selectedIds.has(id));
  });
  if (relevantPrecedence.length) {
    lines.push('', 'CROSS-RULE PRECEDENCE (use this to decide which rule governs when more than one could match the same text):');
    relevantPrecedence.forEach((entry) => {
      lines.push(`- Conflict: ${entry.conflict}`);
      entry.resolutionOrder.forEach((r, i) => lines.push(`  ${i + 1}) ${r}`));
    });
  }

  if (executionSpec.conformanceNotes) {
    lines.push('', `Note: ${executionSpec.conformanceNotes}`);
  }

  return lines.join('\n');
}

/**
 * Render foundational STE conventions and the standard's own recurring-error
 * word table from ste-standard-context.json. Gated on the same "does this
 * rule selection depend on the dictionary" flag as buildDictionaryLookupBlock,
 * since this content is a vocabulary aid.
 * @param {object} [standardContext] - parsed ste-standard-context.json
 * @param {boolean} needsDictionary
 * @returns {string}
 */
function buildStandardContextBlock(standardContext, needsDictionary) {
  if (!standardContext || !needsDictionary) return '';
  const lines = ['STE BACKGROUND (foundational conventions the rules above assume):'];
  (standardContext.twoPartModel?.scopeNotes || []).forEach((n) => lines.push(`- ${n}`));

  if (standardContext.recurringErrors?.pairs?.length) {
    lines.push('', "COMMONLY MISUSED WORDS (the standard's own list -- treat as a strong prior, not exhaustive):");
    standardContext.recurringErrors.pairs.forEach(([bad, good]) => lines.push(`- ${bad} -> ${good}`));
  }

  return lines.join('\n');
}

/**
 * Build the consolidated compliance-check prompt for a set of rules and text.
 * @param {Array<object>} rules
 * @param {string} text
 * @param {Array<{word: string, entries: object[]}>} [dictionaryResolutions] - from dictionary-lookup.js resolve(text)
 * @param {{executionSpec?: object, standardContext?: object}} [context] - parsed ste-execution-spec.json / ste-standard-context.json
 * @returns {string}
 */
function buildCheckPrompt(rules, text, dictionaryResolutions, context = {}) {
  const catalogue = buildRuleCatalogue(rules, 'check');
  const needsDictionary = rules.some((r) => DICTIONARY_DEPENDENT_RULE_IDS.has(r.id));
  const dictionaryBlock = needsDictionary ? buildDictionaryLookupBlock(dictionaryResolutions) : '';
  const executionSpecBlock = buildExecutionSpecBlock(context.executionSpec, rules);
  const standardContextBlock = buildStandardContextBlock(context.standardContext, needsDictionary);

  return `You are an expert reviewer applying the ASD-STE100 Simplified Technical English (STE) standard.

Evaluate the TEXT below against every rule listed under RULES. Apply each rule independently and flag every deviation you find.

RULES:
${catalogue}
${executionSpecBlock ? '\n' + executionSpecBlock + '\n' : ''}${dictionaryBlock ? '\n' + dictionaryBlock + '\n' : ''}${standardContextBlock ? '\n' + standardContextBlock + '\n' : ''}
TEXT TO EVALUATE:
"""
${text}
"""

INSTRUCTIONS:
- Only flag violations of the rules listed above; never invent a rule id that is not listed.
- For every violation, "quote" must be an exact, verbatim substring copied from TEXT (so it can be located and highlighted).
- Use each rule's default severity unless the specific instance clearly warrants a different one (error = blocks compliance, warning = should be fixed, info = advisory).
- Do not report the same violation more than once, and do not flag a rule if TEXT already complies with it.
- If you are not confident a rule is actually violated, do not report it.

Respond with ONLY valid JSON (no markdown code fences, no commentary) matching this shape:
{
  "violations": [
    {
      "ruleId": "1.1",
      "quote": "exact text copied from TEXT",
      "message": "specific explanation of the deviation",
      "severity": "error",
      "suggestedFix": "a compliant replacement for the quoted text"
    }
  ]
}
If there are no violations, respond with {"violations": []}.`;
}

/**
 * Build the consolidated rewrite prompt for a set of rules and text.
 * @param {Array<object>} rules
 * @param {string} text
 * @param {Array<{word: string, entries: object[]}>} [dictionaryResolutions] - from dictionary-lookup.js resolve(text)
 * @param {{executionSpec?: object, standardContext?: object}} [context] - parsed ste-execution-spec.json / ste-standard-context.json
 * @returns {string}
 */
function buildRewritePrompt(rules, text, dictionaryResolutions, context = {}) {
  const catalogue = buildRuleCatalogue(rules, 'rewrite');
  const needsDictionary = rules.some((r) => DICTIONARY_DEPENDENT_RULE_IDS.has(r.id));
  const dictionaryBlock = needsDictionary ? buildDictionaryLookupBlock(dictionaryResolutions) : '';
  const executionSpecBlock = buildExecutionSpecBlock(context.executionSpec, rules);
  const standardContextBlock = buildStandardContextBlock(context.standardContext, needsDictionary);

  return `You are an expert technical writer rewriting text to comply with the ASD-STE100 Simplified Technical English (STE) standard.

Rewrite the ENTIRE TEXT below so it complies with every rule listed under RULES. Preserve technical meaning, safety information, and structure (numbered steps, warnings/cautions, formatting).

RULES:
${catalogue}
${executionSpecBlock ? '\n' + executionSpecBlock + '\n' : ''}${dictionaryBlock ? '\n' + dictionaryBlock + '\n' : ''}${standardContextBlock ? '\n' + standardContextBlock + '\n' : ''}
TEXT TO REWRITE:
"""
${text}
"""

INSTRUCTIONS:
- Rewrite the full text, not just the violating parts; parts that already comply should be left unchanged.
- Every entry in "changeLog" must reference one of the rule ids listed above and correspond to an actual change you made.
- Do not remove technical content, quantities, or safety information.
- If nothing needed to change, "changeLog" should be an empty array and "rewrittenText" should equal the input text.

Respond with ONLY valid JSON (no markdown code fences, no commentary) matching this shape:
{
  "rewrittenText": "the full rewritten text",
  "changeLog": [
    {
      "ruleId": "1.1",
      "original": "original snippet",
      "revised": "revised snippet",
      "reason": "why this change was made"
    }
  ]
}`;
}

const STEPrompts = {
  buildRuleCatalogue,
  buildDictionaryLookupBlock,
  buildExecutionSpecBlock,
  buildStandardContextBlock,
  buildCheckPrompt,
  buildRewritePrompt,
  DICTIONARY_DEPENDENT_RULE_IDS,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = STEPrompts;
}
if (typeof window !== 'undefined') {
  window.STEPrompts = STEPrompts;
}
