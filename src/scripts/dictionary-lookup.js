// STE controlled-dictionary lookup.
//
// Resolves the words actually present in a piece of input text against the
// Part 2 dictionary (src/data/dictionary.json), so rules that depend on word
// approval status (1.1-1.4, 1.14, 3.1, 3.3, 3.7, 9.1-9.3) can be checked
// against ground truth instead of an LLM guessing whether a word "sounds"
// approved. Only the words present in the current input are ever sent to the
// LLM -- the full dictionary (2000+ entries) is never embedded in a prompt.

const WORD_RE = /[A-Za-z][A-Za-z'-]*/g;

let dictionaryIndex = null; // Map<lowercase lemma, entry[]>
let loadPromise = null;

function buildIndex(dictionaryDoc) {
  const index = new Map();
  for (const entry of dictionaryDoc.entries || []) {
    const key = entry.lemma.toLowerCase();
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(entry);
  }
  return index;
}

/**
 * Load and index the dictionary. Safe to call multiple times; only fetches once.
 * @param {string} [url] - path to dictionary.json, relative to the page.
 * @returns {Promise<void>}
 */
function load(url = 'data/dictionary.json') {
  if (loadPromise) return loadPromise;
  loadPromise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load dictionary (HTTP ${res.status})`);
      return res.json();
    })
    .then((doc) => {
      dictionaryIndex = buildIndex(doc);
    })
    .catch((err) => {
      console.warn('STE dictionary lookup unavailable:', err.message);
      dictionaryIndex = new Map();
    });
  return loadPromise;
}

/**
 * Resolve every distinct word in `text` against the loaded dictionary.
 * Call load() first (and await it) or this returns an empty result.
 * @param {string} text
 * @returns {Array<{word: string, entries: object[]}>} only words found in the dictionary
 */
function resolve(text) {
  if (!dictionaryIndex || !text) return [];
  const seen = new Set();
  const results = [];
  const matches = text.match(WORD_RE) || [];
  for (const raw of matches) {
    const key = raw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const entries = dictionaryIndex.get(key);
    if (entries) results.push({ word: raw, entries });
  }
  return results;
}

/** @returns {boolean} whether the dictionary has finished loading (even if it failed). */
function isReady() {
  return dictionaryIndex !== null;
}

const STEDictionary = { load, resolve, isReady };

if (typeof module !== 'undefined' && module.exports) {
  module.exports = STEDictionary;
}
if (typeof window !== 'undefined') {
  window.STEDictionary = STEDictionary;
}
