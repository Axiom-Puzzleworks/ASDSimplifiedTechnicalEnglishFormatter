// Sample-text library for the Prompt Lab.
//
// Every sample is built from the standard's own non-STE examples already
// embedded in ste-rules.json (rule.examples[].nonSte) -- nothing here is
// fabricated. Composite samples concatenate examples from a spread of
// sections so a single sample text exercises several rules at once, which is
// the useful case for testing the consolidated one-call-per-mode design.

/**
 * @param {Array<object>} rules - the full rule pack (ste-rules.json rules[])
 * @returns {Array<{id: string, label: string, text: string}>}
 */
function buildSampleLibrary(rules) {
  const withExamples = rules.filter((r) => r.examples?.length);

  const perRule = withExamples.map((r) => ({
    id: `rule-${r.id}`,
    label: `Rule ${r.id} — ${r.title}`,
    text: r.examples[0].nonSte,
  }));

  return [...buildCompositeSamples(withExamples), ...perRule];
}

function buildCompositeSamples(withExamples) {
  const bySection = new Map();
  withExamples.forEach((r) => {
    if (!bySection.has(r.section)) bySection.set(r.section, []);
    bySection.get(r.section).push(r);
  });
  const sections = [...bySection.keys()].sort((a, b) => a - b);

  // Walk the sections starting at `offset`, taking one rule from each, so
  // successive composites don't just repeat the same rules.
  function pickSpread(count, offset) {
    const picked = [];
    for (let i = 0; i < sections.length && picked.length < count; i++) {
      const sectionRules = bySection.get(sections[(i + offset) % sections.length]);
      const rule = sectionRules[offset % sectionRules.length];
      if (rule) picked.push(rule);
    }
    return picked;
  }

  const composites = [
    { id: 'composite-1', label: 'Composite sample A (spread across sections)', rules: pickSpread(4, 0) },
    { id: 'composite-2', label: 'Composite sample B (spread across sections)', rules: pickSpread(4, 2) },
  ].map((c) => ({
    id: c.id,
    label: c.label,
    text: c.rules.map((r) => r.examples[0].nonSte).join(' '),
  }));

  const allRulesSample = {
    id: 'all-rules',
    label: `All rules combined (${withExamples.length} examples — stress test)`,
    text: withExamples.map((r) => r.examples[0].nonSte).join(' '),
  };

  return [...composites, allRulesSample];
}

const STEPromptLab = { buildSampleLibrary };

if (typeof module !== 'undefined' && module.exports) {
  module.exports = STEPromptLab;
}
if (typeof window !== 'undefined') {
  window.STEPromptLab = STEPromptLab;
}
