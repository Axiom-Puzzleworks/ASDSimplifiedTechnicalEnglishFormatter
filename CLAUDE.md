# STE Editor - Project Documentation

> **Note:** This document is the original planning/design doc written before the app was built, and parts of it (tech stack, file layout, testing strategy, phases) describe the original plan rather than what actually shipped. For an accurate, current description of the repo, see [README.md](README.md). The rule-data model, LLM integration strategy, and user-workflow sections below remain accurate.

## Project Overview

**STE Editor** is a web-based tool for evaluating technical text against the ASD-STE100 (Simplified Technical English) standard. It provides interactive rule-based analysis, real-time deviation detection, and LLM-powered recommendations for improving compliance with STE writing guidelines.

### What is STE?

ASD-STE100 is an international standard for technical documentation used primarily in aerospace, defense, and related industries. It provides:
- A set of 53 writing rules organized into 9 sections
- A controlled dictionary of ~2,000 approved words
- Guidelines for 22 categories of technical nouns
- Standards for procedural and descriptive writing

The goal of STE is to ensure technical documentation is clear, unambiguous, and easily understood by non-native English speakers.

## Technology Stack (as built)

- **Frontend**: HTML5, CSS3, vanilla JavaScript — no build step, no framework, no bundler. `src/index.html` loads `src/scripts/*.js` directly via `<script>` tags.
- **LLM Integration**:
  - Local: Ollama (`src/scripts/ollama.js`)
  - Remote: OpenAI, Anthropic, Google, Grok (`src/scripts/openai.js`, `anthropic.js`, `google.js`, `grok.js`) — each calls its provider's API directly from the browser
- **Styling**: CSS with theme support (light/dark) in `src/styles/`
- **Node** is used only for offline tooling (`scripts/generate-artifacts.js`, `test/validate-data.js`), not for running the app itself

## Core Features

### 1. Text Analysis Engine
- Parse input text and extract sentences/paragraphs
- Evaluate against selectable STE rules
- Identify deviations and their locations in text
- Use LLM calls to validate rules that require semantic understanding

### 2. Rule Management System
- **Rule Types**:
  - Programmatic (regex-based, syntax-based)
  - LLM-based (semantic, contextual)
  - Hybrid (combination of both)

- **Rule Selection**: Users can enable/disable rules before evaluation
- **Rule Transparency**: Browse ruleset, view STE standard references, see rule definitions

### 3. Highlighting & Visualization
- Highlight deviations in the input text (color-coded by severity)
- Display rules applied and their locations
- Show before/after comparison for applied fixes

### 4. Recommendation Engine
- First pass: Detect violations and generate recommendations
- LLM-powered: Call LLM to generate contextual fixes for each rule violation
- Second pass: Apply selected recommendations with highlighting

### 5. LLM Configuration
- Support for local Ollama models and remote API-based LLMs
- Model selection UI
- Configuration panel for API keys, endpoints, model parameters

## Project Structure (as built)

```
ste-editor/
├── src/
│   ├── index.html                    # Single-page app entry point
│   ├── styles/
│   │   ├── main.css                  # Main stylesheet
│   │   └── theme.css                 # Light/dark theme
│   ├── scripts/
│   │   ├── app.js                    # Main application logic and UI wiring
│   │   ├── prompts.js                # Consolidated prompt builders (single source of truth)
│   │   ├── prompt-lab.js             # Sample-text library for the in-app Prompt Lab tab
│   │   ├── dictionary-lookup.js      # Resolves words in input text against dictionary.json
│   │   ├── anthropic.js / openai.js / google.js / grok.js / ollama.js  # Per-provider LLM clients
│   │   └── llm/parse-json-response.js # Shared JSON-from-markdown-fence parser
│   └── data/
│       ├── ste-rules.json            # The 53-rule STE rule pack
│       ├── dictionary.json           # STE controlled dictionary (~2,000 entries)
│       ├── ste-execution-spec.json   # Checker processing-order/precedence spec
│       ├── ste-standard-context.json # Foundational STE conventions + recurring-error words
│       ├── termbase-schema.json      # Schema for an org-specific term database
│       └── termbase.sample.json      # Sample termbase data
├── artifacts/                        # Generated, portable prompt/skill exports (see artifacts/README.md)
├── scripts/generate-artifacts.js     # Regenerates artifacts/ from ste-rules.json + prompts.js
├── test/validate-data.js             # Data-shape + artifact-freshness smoke test
└── README.md                         # Current, user-facing documentation
```

## Data Structure: STE Rules

Each rule should capture:

```typescript
interface SteRule {
  id: string;                    // e.g., "1.1", "3.2"
  section: number;               // 1-9
  title: string;                // Rule title
  description: string;          // Full rule text
  category: "grammar" | "vocabulary" | "style" | "formatting" | "safety";
  evaluationType: "programmatic" | "llm" | "hybrid";
  
  // Reference to STE standard
  standardReference: {
    page: number;
    section: string;
  };
  
  // For programmatic rules
  patterns?: RegExp[];           // Regex patterns to match violations
  checks?: (text: string) => Violation[];
  
  // For LLM rules
  llmPrompt?: string;           // Prompt to send to LLM for evaluation
  llmValidation?: (response: string) => boolean;
  
  examples: {
    nonSte: string;             // Non-compliant example
    ste: string;                // STE-compliant example
  }[];
  
  relatedRules?: string[];      // References to other rules
}

interface Violation {
  ruleId: string;
  severity: "error" | "warning" | "info";
  location: {
    start: number;              // Character offset in text
    end: number;
  };
  text: string;                // Quoted text from input
  message: string;             // User-friendly description
  recommendation?: string;      // Suggested fix (LLM-generated)
}
```

## LLM Integration Strategy

### Local Ollama:
1. User runs `ollama pull [model-name]` (e.g., `mistral`, `llama2`)
2. Tool connects to http://localhost:11434 (configurable)
3. Queries /api/generate endpoint for rule violations
4. Supports any Ollama-compatible model

### Remote APIs (OpenAI, Anthropic, etc.):
1. User provides API key via settings
2. Configuration stores endpoint URL, model name, credentials
3. Tool abstracts differences behind common interface
4. Supports streaming responses

### Prompt Template for Rule Evaluation:

```
You are evaluating technical text against the ASD-STE100 Simplified Technical English standard.

Rule: {rule_title}
Rule Description: {rule_description}

Text to evaluate: "{text_snippet}"

Determine if this text violates the rule. Respond in JSON format:
{
  "passed": boolean,
  "reason": "explanation",
  "recommendation": "suggested fix (or null if no fix needed)"
}
```

## User Workflow

### 1. Initial Setup
- User opens tool
- Sees configuration options for LLM selection
- Can test LLM connection

### 2. Text Analysis
1. User pastes text into editor
2. Selects which rules to apply (with recommended preset)
3. Clicks "Analyze"
4. Tool:
   - Runs programmatic checks first (fast)
   - Queues LLM-based rules
   - Displays results as they arrive
   - Highlights violations in input text

### 3. Review Results
- See list of violations organized by:
  - Rule ID
  - Severity
  - Location in text
- Click on violation to see:
  - Full rule definition
  - Reference to STE standard
  - Examples (STE vs. non-STE)
  - Recommended fix

### 4. Apply Recommendations
- User selects which recommendations to apply
- Second pass: LLM applies fixes to text
- Output shows:
  - Fixed text
  - Highlighting showing what changed
  - Confidence level for each fix

### 5. Browse Rules
- Dedicated "Rule Browser" view
- Search/filter by rule, section, or keyword
- View full rule text with examples
- Link to page number in STE standard PDF

## Key Design Decisions

### Hybrid Evaluation Approach
- **Programmatic rules**: Fast, deterministic (spelling, word choice, sentence length)
- **LLM rules**: Flexible, context-aware (semantic meaning, style, clarity)
- **User control**: Rules can be toggled, allowing fine-grained control

### Transparency First
- Every deviation has a clickable reference to the rule
- Every rule links back to the STE standard
- Users can see exactly which rules were applied
- LLM reasoning is exposed (prompts, model choice)

### Offline-First Architecture
- Can run entirely in browser with Ollama (local inference)
- No requirement for cloud services
- Optional cloud support for those who prefer it
- Users control where their text is processed

## Implementation Phases

### Phase 1: Foundation (Week 1)
- Extract STE rules from PDF into structured JSON
- Create basic HTML/CSS layout
- Implement core text editor and results display
- Programmatic rule evaluation for ~20 basic rules

### Phase 2: LLM Integration (Week 2)
- Implement LLM client abstraction (Ollama + API providers)
- Create LLM-based rule definitions
- Add LLM configuration UI
- Test with Ollama locally

### Phase 3: UI & UX Polish (Week 2-3)
- Text highlighting and diff visualization
- Rule browser interface
- Settings/configuration panel
- Light/dark theme support

### Phase 4: Testing & Refinement (Week 3-4)
- End-to-end testing with sample STE documents
- Performance optimization
- Error handling and user feedback
- Documentation

## Testing Strategy

### Unit Tests
- Rule evaluation engine
- Text processing utilities
- LLM response parsing

### Integration Tests
- Full analysis workflow (text input → violations → recommendations)
- LLM integration with mock responses
- UI component interactions

### E2E Tests
- Complete user workflows with sample documents
- Both Ollama and API-based LLM paths

## Future Enhancements

- Batch processing of multiple files
- Integration with documentation platforms (Confluence, etc.)
- Rule customization UI (create company-specific rules)
- Performance analytics (track improvements over time)
- Collaborative features (share analysis results)
- Plugin system for custom evaluators
- Translation/internationalization
