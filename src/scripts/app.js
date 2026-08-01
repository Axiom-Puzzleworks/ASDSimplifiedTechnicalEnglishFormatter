// STE Editor - Main Application (JavaScript)

const app = (() => {
  let state = {
    selectedRules: new Set(),
    textInput: '',
    isAnalyzing: false,
    llmConfig: {
      provider: 'ollama',
      model: 'qwen3:14b',
      endpoint: 'http://localhost:11434',
    },
    currentView: 'editor',
  };

  let rules = [];
  let executionSpec = null;
  let standardContext = null;
  let promptLabSamples = [];
  let ollamaClient = null;
  let grokClient = null;
  let openaiClient = null;
  let anthropicClient = null;
  let googleClient = null;
  let availableModels = [];

  const PROVIDER_DEFAULTS = {
    ollama: { endpoint: 'http://localhost:11434', model: 'qwen3:14b' },
    grok: { endpoint: 'https://api.x.ai/v1', model: 'grok-4.5' },
    openai: { endpoint: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
    anthropic: { endpoint: 'https://api.anthropic.com/v1', model: 'claude-sonnet-5' },
    google: { endpoint: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-2.5-flash' },
  };

  const PROVIDER_LABELS = {
    ollama: 'Ollama',
    grok: 'Grok',
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    google: 'Google',
    custom: 'the custom endpoint',
  };

  // Initialize the application
  async function init() {
    try {
      // Load the canonical rule pack (requires the app to be served over http,
      // not opened via file://)
      const response = await fetch('data/ste-rules.json');
      if (!response.ok) {
        throw new Error(`Failed to load rule pack (HTTP ${response.status})`);
      }
      const data = await response.json();
      rules = data.rules;
      console.log(`✓ Loaded ${rules.length} rules from data/ste-rules.json`);

      // Load the checker-policy context files that feed the "definitive"
      // check/rewrite prompts (processing methodology, cross-rule precedence,
      // recurring-error word table). Small, fixed-size files -- fetched once
      // up front like ste-rules.json, unlike the large dictionary below.
      try {
        const [specRes, contextRes] = await Promise.all([
          fetch('data/ste-execution-spec.json'),
          fetch('data/ste-standard-context.json'),
        ]);
        executionSpec = specRes.ok ? await specRes.json() : null;
        standardContext = contextRes.ok ? await contextRes.json() : null;
      } catch (contextError) {
        console.warn('Failed to load execution-spec/standard-context, prompts will omit them:', contextError);
      }

      // Load the controlled dictionary in the background; check/rewrite calls
      // await isReady() lazily via resolve(), which degrades to "no lookup
      // results" if this hasn't finished (or failed) yet.
      window.STEDictionary?.load('data/dictionary.json').then(() => renderPromptLabPreview());

      // Set up event listeners
      setupEventListeners();

      // Load saved settings
      loadSettings();

      // Initialize the active LLM client based on saved settings
      try {
        const client = getClientForProvider(state.llmConfig.provider, state.llmConfig.endpoint, state.llmConfig.apiKey);
        if (client) {
          console.log(`✓ ${providerLabel(state.llmConfig.provider)} client initialized`);
          await loadModelsForClient(client, state.llmConfig.provider);
        } else {
          console.warn(`No client available for provider "${state.llmConfig.provider}"`);
          addModelToSelector(PROVIDER_DEFAULTS[state.llmConfig.provider]?.model || state.llmConfig.model);
        }
      } catch (llmError) {
        console.warn('LLM client initialization failed, continuing without LLM:', llmError);
      }

      // Populate rule selector
      populateRuleSelector();

      // Populate rule browser
      filterRules('');

      // Populate Prompt Lab sample library and render its initial preview
      populatePromptLabSamples();
      renderPromptLabPreview();

      // Set default theme
      applyTheme();

      console.log(`✓ STE Editor initialized with ${rules.length} rules`);
    } catch (error) {
      console.error('Failed to initialize app:', error);
      showError('Failed to load application. Please refresh the page.');
    }
  }

  function providerLabel(provider) {
    return PROVIDER_LABELS[provider] || provider;
  }

  // Returns the client instance for a given provider, creating or refreshing
  // it if the endpoint/API key have changed since it was last built.
  function getClientForProvider(provider, endpoint, apiKey) {
    if (provider === 'ollama' && typeof OllamaClient !== 'undefined') {
      const resolvedEndpoint = endpoint || PROVIDER_DEFAULTS.ollama.endpoint;
      if (!ollamaClient || ollamaClient.endpoint !== resolvedEndpoint) {
        ollamaClient = new window.OllamaClient(resolvedEndpoint);
      }
      return ollamaClient;
    }

    if (provider === 'grok' && typeof GrokClient !== 'undefined') {
      const resolvedEndpoint = endpoint || PROVIDER_DEFAULTS.grok.endpoint;
      if (!grokClient || grokClient.endpoint !== resolvedEndpoint || grokClient.apiKey !== apiKey) {
        grokClient = new window.GrokClient(apiKey, resolvedEndpoint);
      }
      return grokClient;
    }

    if (provider === 'openai' && typeof OpenAIClient !== 'undefined') {
      const resolvedEndpoint = endpoint || PROVIDER_DEFAULTS.openai.endpoint;
      if (!openaiClient || openaiClient.endpoint !== resolvedEndpoint || openaiClient.apiKey !== apiKey) {
        openaiClient = new window.OpenAIClient(apiKey, resolvedEndpoint);
      }
      return openaiClient;
    }

    if (provider === 'anthropic' && typeof AnthropicClient !== 'undefined') {
      const resolvedEndpoint = endpoint || PROVIDER_DEFAULTS.anthropic.endpoint;
      if (!anthropicClient || anthropicClient.endpoint !== resolvedEndpoint || anthropicClient.apiKey !== apiKey) {
        anthropicClient = new window.AnthropicClient(apiKey, resolvedEndpoint);
      }
      return anthropicClient;
    }

    if (provider === 'google' && typeof GoogleClient !== 'undefined') {
      const resolvedEndpoint = endpoint || PROVIDER_DEFAULTS.google.endpoint;
      if (!googleClient || googleClient.endpoint !== resolvedEndpoint || googleClient.apiKey !== apiKey) {
        googleClient = new window.GoogleClient(apiKey, resolvedEndpoint);
      }
      return googleClient;
    }

    return null;
  }

  function getActiveClient() {
    return getClientForProvider(state.llmConfig.provider, state.llmConfig.endpoint, state.llmConfig.apiKey);
  }

  // Sets endpoint default / API key placeholder to match the selected provider.
  function applyProviderUI(provider) {
    const defaults = PROVIDER_DEFAULTS[provider];
    const endpointInput = document.getElementById('llm-endpoint');
    const apiKeyInput = document.getElementById('llm-apikey');

    if (endpointInput && defaults) {
      const isEmptyOrDefault = !endpointInput.value || Object.values(PROVIDER_DEFAULTS).some((d) => d.endpoint === endpointInput.value);
      if (isEmptyOrDefault) endpointInput.value = defaults.endpoint;
    }

    if (apiKeyInput) {
      apiKeyInput.placeholder = provider === 'ollama' ? 'Not required for Ollama' : `Your ${providerLabel(provider)} API key`;
    }
  }

  async function loadModelsForClient(client, provider) {
    const modelSelect = document.getElementById('llm-model');
    if (modelSelect) modelSelect.innerHTML = '<option value="">Select a model...</option>';

    const fallback = PROVIDER_DEFAULTS[provider]?.model;

    try {
      if (!client) throw new Error(`${providerLabel(provider)} client not initialized`);

      const models = await client.getModels();
      console.log(`Received models from ${providerLabel(provider)}:`, models);

      availableModels = models.map((m) => m.name || m.model);
      console.log('Parsed model names:', availableModels);

      // Populate model selector
      if (availableModels.length > 0) {
        availableModels.forEach((model) => {
          addModelToSelector(model);
        });
        console.log(`✓ Loaded ${availableModels.length} ${providerLabel(provider)} model(s): ${availableModels.join(', ')}`);
        return;
      }

      throw new Error('No models returned');
    } catch (error) {
      console.warn(`Could not load ${providerLabel(provider)} models, using default:`, error.message || error);
      if (fallback) {
        addModelToSelector(fallback);
        if (modelSelect) modelSelect.value = fallback;
      }
    }
  }

  function addModelToSelector(model) {
    const modelSelect = document.getElementById('llm-model');
    if (!modelSelect) return;

    // Check if this model already exists
    for (let option of modelSelect.options) {
      if (option.value === model) return;
    }

    // Add new option
    const option = document.createElement('option');
    option.value = model;
    option.textContent = model;
    if (model === state.llmConfig.model) {
      option.selected = true;
    }
    modelSelect.appendChild(option);
  }

  function setupEventListeners() {
    console.log('setupEventListeners called');
    // View navigation
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.nav-btn');
        const view = viewBtn?.dataset.view;
        if (view) switchView(view);
      });
    });

    // Editor view
    const textInput = document.getElementById('text-input');
    if (textInput) {
      textInput.addEventListener('input', () => {
        state.textInput = textInput.value;
        updateWordCount();
      });
    }

    const checkBtn = document.getElementById('check-btn');
    if (checkBtn) {
      checkBtn.addEventListener('click', runCheckMode);
    }

    const rewriteBtn = document.getElementById('rewrite-btn');
    if (rewriteBtn) {
      rewriteBtn.addEventListener('click', runRewriteMode);
    }

    const clearBtn = document.getElementById('clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        textInput.value = '';
        state.textInput = '';
        updateWordCount();
        clearResults();
      });
    }

    // Rule selector
    const selectAllBtn = document.getElementById('select-all-btn');
    const deselectAllBtn = document.getElementById('deselect-all-btn');
    if (selectAllBtn) selectAllBtn.addEventListener('click', selectAllRules);
    if (deselectAllBtn) deselectAllBtn.addEventListener('click', deselectAllRules);

    // Rule browser
    const ruleSearch = document.getElementById('rule-search');
    if (ruleSearch) {
      ruleSearch.addEventListener('input', () => filterRules(ruleSearch.value));
    }

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        e.target.classList.add('active');
        const filter = e.target.dataset.filter || 'all';
        filterRules('', filter);
      });
    });

    // Prompt Lab
    const promptLabMode = document.getElementById('promptlab-mode');
    if (promptLabMode) promptLabMode.addEventListener('change', renderPromptLabPreview);

    const promptLabSampleSelect = document.getElementById('promptlab-sample-select');
    const promptLabTextInput = document.getElementById('promptlab-text-input');
    if (promptLabSampleSelect && promptLabTextInput) {
      promptLabSampleSelect.addEventListener('change', () => {
        const sample = promptLabSamples.find((s) => s.id === promptLabSampleSelect.value);
        promptLabTextInput.value = sample ? sample.text : '';
        renderPromptLabPreview();
      });
    }
    if (promptLabTextInput) {
      promptLabTextInput.addEventListener('input', renderPromptLabPreview);
    }

    document.querySelectorAll('.promptlab-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchPromptLabTab(btn.dataset.promptlabTab));
    });

    const promptLabRunBtn = document.getElementById('promptlab-run-btn');
    if (promptLabRunBtn) promptLabRunBtn.addEventListener('click', runPromptLab);

    // Settings view
    const themeSelect = document.getElementById('theme-select');
    if (themeSelect) {
      themeSelect.addEventListener('change', (e) => {
        const theme = e.target.value;
        setTheme(theme);
      });
    }

    const providerSelect = document.getElementById('llm-provider');
    if (providerSelect) {
      providerSelect.addEventListener('change', (e) => {
        const provider = e.target.value;
        applyProviderUI(provider);

        const modelSelect = document.getElementById('llm-model');
        const defaults = PROVIDER_DEFAULTS[provider];
        if (modelSelect) {
          modelSelect.innerHTML = '<option value="">Select a model...</option>';
          if (defaults) {
            addModelToSelector(defaults.model);
            modelSelect.value = defaults.model;
          }
        }
      });
    }

    const testConnectionBtn = document.getElementById('test-connection-btn');
    if (testConnectionBtn) {
      testConnectionBtn.addEventListener('click', testLLMConnection);
    }

    const saveSettingsBtn = document.getElementById('save-settings-btn');
    if (saveSettingsBtn) {
      saveSettingsBtn.addEventListener('click', saveSettings);
    }
  }

  function switchView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));

    // Show selected view
    const viewElement = document.getElementById(`${viewName}-view`);
    if (viewElement) viewElement.classList.add('active');

    // Mark button as active
    const btn = document.querySelector(`[data-view="${viewName}"]`);
    if (btn) btn.classList.add('active');

    state.currentView = viewName;
  }

  function updateWordCount() {
    const wordCount = state.textInput.trim().split(/\s+/).filter((w) => w.length > 0).length;
    const charCount = state.textInput.length;

    const wordElement = document.getElementById('word-count');
    const charElement = document.getElementById('char-count');
    if (wordElement) wordElement.textContent = wordCount.toString();
    if (charElement) charElement.textContent = charCount.toString();
  }

  function populateRuleSelector() {
    const container = document.getElementById('rule-checkboxes');
    if (!container) return;

    container.innerHTML = '';

    // Group rules by section
    const bySection = new Map();
    rules.forEach((rule) => {
      if (!bySection.has(rule.section)) bySection.set(rule.section, []);
      bySection.get(rule.section).push(rule);
    });

    // Create grouped checkboxes
    bySection.forEach((sectionRules, section) => {
      const group = document.createElement('div');
      group.className = 'checkbox-group';
      group.style.marginBottom = 'var(--spacing-md)';
      group.style.paddingBottom = 'var(--spacing-md)';
      group.style.borderBottom = '1px solid var(--color-border)';

      const title = document.createElement('h4');
      title.textContent = `Section ${section}`;
      title.style.fontSize = '0.75rem';
      title.style.textTransform = 'uppercase';
      title.style.color = 'var(--color-text-secondary)';
      title.style.marginBottom = 'var(--spacing-sm)';
      group.appendChild(title);

      sectionRules.forEach((rule) => {
        const label = document.createElement('label');
        label.className = 'checkbox-item';

        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = rule.id;
        input.checked = state.selectedRules.has(rule.id);
        input.addEventListener('change', (e) => {
          if (e.target.checked) {
            state.selectedRules.add(rule.id);
          } else {
            state.selectedRules.delete(rule.id);
          }
          renderPromptLabPreview();
        });

        const content = document.createElement('div');
        const ruleTitle = document.createElement('span');
        ruleTitle.className = 'checkbox-label-title';
        ruleTitle.textContent = rule.title;

        const ruleId = document.createElement('span');
        ruleId.className = 'checkbox-label-id';
        ruleId.textContent = `Rule ${rule.id}`;

        content.appendChild(ruleTitle);
        content.appendChild(ruleId);

        label.appendChild(input);
        label.appendChild(content);
        group.appendChild(label);
      });

      container.appendChild(group);
    });

    // Select first 10 rules by default
    const firstTen = rules.slice(0, 10);
    firstTen.forEach((r) => state.selectedRules.add(r.id));
    updateRuleCheckboxes();
  }

  function updateRuleCheckboxes() {
    document.querySelectorAll('.checkbox-item input[type="checkbox"]').forEach((cb) => {
      cb.checked = state.selectedRules.has(cb.value);
    });
  }

  function selectAllRules() {
    state.selectedRules.clear();
    rules.forEach((r) => state.selectedRules.add(r.id));
    updateRuleCheckboxes();
    renderPromptLabPreview();
  }

  function deselectAllRules() {
    state.selectedRules.clear();
    updateRuleCheckboxes();
    renderPromptLabPreview();
  }

  function getSelectedRuleObjects() {
    return rules.filter((r) => state.selectedRules.has(r.id));
  }

  function setModeResultsVisibility(mode) {
    const checkPanel = document.getElementById('check-mode-results');
    const rewritePanel = document.getElementById('rewrite-mode-results');
    if (checkPanel) checkPanel.classList.toggle('hidden', mode !== 'check');
    if (rewritePanel) rewritePanel.classList.toggle('hidden', mode !== 'rewrite');
  }

  function updatePromptInspector(promptText, responseText) {
    const reqEl = document.getElementById('prompt-inspector-request');
    const resEl = document.getElementById('prompt-inspector-response');
    if (reqEl) reqEl.textContent = promptText;
    if (resEl) resEl.textContent = responseText;
  }

  function requireReadyToRun() {
    if (!state.textInput.trim()) {
      showError('Please enter text first.');
      return null;
    }
    if (state.selectedRules.size === 0) {
      showError('Please select at least one rule.');
      return null;
    }
    const client = getActiveClient();
    if (!client || !state.llmConfig.model) {
      showError('Please configure and select an LLM provider/model in Settings.');
      return null;
    }
    return client;
  }

  // Renders the exact prompt string for `mode` ('check'|'rewrite') against
  // `ruleObjects`/`text`, including the execution-spec/standard-context
  // blocks -- the single place both the live run path and the read-only
  // Prompt Lab preview go through, so they can never drift apart.
  function assemblePrompt(mode, ruleObjects, text, dictionaryResolutions) {
    const context = { executionSpec, standardContext };
    return mode === 'rewrite'
      ? window.STEPrompts.buildRewritePrompt(ruleObjects, text, dictionaryResolutions, context)
      : window.STEPrompts.buildCheckPrompt(ruleObjects, text, dictionaryResolutions, context);
  }

  // Assembles the mode-appropriate prompt, sends it to `client`, and parses
  // the JSON response. Shared by the Editor's Check/Rewrite buttons and the
  // Prompt Lab's Run button.
  async function runPromptAgainstText(mode, ruleObjects, text, client) {
    await window.STEDictionary?.load('data/dictionary.json');
    const dictionaryResolutions = window.STEDictionary?.resolve(text) || [];
    const prompt = assemblePrompt(mode, ruleObjects, text, dictionaryResolutions);
    const responseText = await client.complete({ prompt, model: state.llmConfig.model });
    const parsed = parseJsonResponse(responseText);
    return { prompt, responseText, parsed };
  }

  // Runs the consolidated compliance-check prompt (one LLM call for every
  // selected rule) and renders the resulting violations.
  async function runCheckMode() {
    const client = requireReadyToRun();
    if (!client) return;

    state.isAnalyzing = true;
    showLoading(true);
    setModeResultsVisibility('check');

    try {
      const { prompt, responseText, parsed } = await runPromptAgainstText(
        'check',
        getSelectedRuleObjects(),
        state.textInput,
        client
      );
      updatePromptInspector(prompt, responseText);

      const violations = (parsed.violations || []).map((v) => ({
        ruleId: v.ruleId,
        quote: v.quote || '',
        message: v.message || '',
        severity: ['error', 'warning', 'info'].includes(v.severity) ? v.severity : 'warning',
        suggestedFix: v.suggestedFix || null,
      }));

      displayCheckResults(violations);
    } catch (error) {
      console.error('Check mode failed:', error);
      showError(`Check failed: ${error.message}`);
    } finally {
      state.isAnalyzing = false;
      showLoading(false);
    }
  }

  // Runs the consolidated rewrite prompt (one LLM call for every selected
  // rule) and renders the rewritten text plus a rule-by-rule change log.
  async function runRewriteMode() {
    const client = requireReadyToRun();
    if (!client) return;

    state.isAnalyzing = true;
    showLoading(true);
    setModeResultsVisibility('rewrite');

    try {
      const { prompt, responseText, parsed } = await runPromptAgainstText(
        'rewrite',
        getSelectedRuleObjects(),
        state.textInput,
        client
      );
      updatePromptInspector(prompt, responseText);

      displayRewriteResults(parsed.rewrittenText || '', parsed.changeLog || []);
    } catch (error) {
      console.error('Rewrite mode failed:', error);
      showError(`Rewrite failed: ${error.message}`);
    } finally {
      state.isAnalyzing = false;
      showLoading(false);
    }
  }

  // ---- Prompt Lab ----
  // Read-only preview of the exact prompt buildCheckPrompt/buildRewritePrompt
  // produce for the current rule selection, plus a Run button that executes
  // it via the same runPromptAgainstText() path the Editor uses. No LLM call
  // happens until Run is clicked.

  function populatePromptLabSamples() {
    const select = document.getElementById('promptlab-sample-select');
    if (!select || !window.STEPromptLab) return;
    promptLabSamples = window.STEPromptLab.buildSampleLibrary(rules);
    promptLabSamples.forEach((sample) => {
      const option = document.createElement('option');
      option.value = sample.id;
      option.textContent = sample.label;
      select.appendChild(option);
    });
  }

  function formatPromptSize(promptText) {
    const chars = promptText.length;
    const estTokens = Math.round(chars / 4);
    return `${chars.toLocaleString()} characters (~${estTokens.toLocaleString()} tokens, rough estimate)`;
  }

  function renderPromptLabPreview() {
    const modeSelect = document.getElementById('promptlab-mode');
    const textInput = document.getElementById('promptlab-text-input');
    const summaryEl = document.getElementById('promptlab-rule-summary');
    const fullPre = document.getElementById('promptlab-full-prompt');
    const sizeEl = document.getElementById('promptlab-size');
    if (!modeSelect || !textInput || !fullPre) return;

    const mode = modeSelect.value === 'rewrite' ? 'rewrite' : 'check';
    const text = textInput.value;
    const ruleObjects = getSelectedRuleObjects();

    if (summaryEl) {
      summaryEl.textContent = `${ruleObjects.length} of ${rules.length} rules selected — change selection on the Editor tab.`;
    }

    if (ruleObjects.length === 0) {
      fullPre.textContent = '(select at least one rule on the Editor tab to render a prompt)';
      if (sizeEl) sizeEl.textContent = '';
      const componentsContainer = document.getElementById('promptlab-components');
      if (componentsContainer) componentsContainer.innerHTML = '';
      return;
    }

    const dictionaryResolutions = window.STEDictionary?.isReady() ? window.STEDictionary.resolve(text) : [];
    const fullPrompt = assemblePrompt(mode, ruleObjects, text, dictionaryResolutions);
    fullPre.textContent = fullPrompt;
    if (sizeEl) sizeEl.textContent = formatPromptSize(fullPrompt);

    renderPromptLabComponents(mode, ruleObjects, dictionaryResolutions);
  }

  function renderPromptLabComponents(mode, ruleObjects, dictionaryResolutions) {
    const container = document.getElementById('promptlab-components');
    if (!container) return;
    container.innerHTML = '';

    const needsDictionary = ruleObjects.some((r) => window.STEPrompts.DICTIONARY_DEPENDENT_RULE_IDS.has(r.id));
    const sections = [
      { title: 'Rule catalogue', body: window.STEPrompts.buildRuleCatalogue(ruleObjects, mode) },
      {
        title: 'Processing methodology & cross-rule precedence',
        body: window.STEPrompts.buildExecutionSpecBlock(executionSpec, ruleObjects),
      },
      {
        title: 'Dictionary lookup',
        body: needsDictionary
          ? window.STEPrompts.buildDictionaryLookupBlock(dictionaryResolutions)
          : '(not included — no selected rule depends on the dictionary)',
      },
      {
        title: 'Standard context (recurring errors)',
        body:
          window.STEPrompts.buildStandardContextBlock(standardContext, needsDictionary) ||
          '(not included — no selected rule depends on the dictionary)',
      },
    ];

    sections.forEach((section) => {
      const details = document.createElement('details');
      details.className = 'promptlab-component';
      details.open = true;

      const summary = document.createElement('summary');
      summary.textContent = section.title;

      const pre = document.createElement('pre');
      pre.textContent = section.body || '(empty for this rule selection)';

      details.appendChild(summary);
      details.appendChild(pre);
      container.appendChild(details);
    });
  }

  function switchPromptLabTab(tab) {
    document.querySelectorAll('.promptlab-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.promptlabTab === tab);
    });
    document.getElementById('promptlab-full-view')?.classList.toggle('hidden', tab !== 'full');
    document.getElementById('promptlab-components-view')?.classList.toggle('hidden', tab !== 'components');
  }

  async function runPromptLab() {
    const textInput = document.getElementById('promptlab-text-input');
    const modeSelect = document.getElementById('promptlab-mode');
    const runBtn = document.getElementById('promptlab-run-btn');
    const resultsPanel = document.getElementById('promptlab-results');
    const parsedResultEl = document.getElementById('promptlab-parsed-result');
    const rawResponseEl = document.getElementById('promptlab-raw-response');
    if (!textInput || !modeSelect) return;

    const text = textInput.value.trim();
    if (!text) {
      showError('Pick a sample or enter text to run against first.');
      return;
    }
    const ruleObjects = getSelectedRuleObjects();
    if (ruleObjects.length === 0) {
      showError('Please select at least one rule on the Editor tab.');
      return;
    }
    const client = getActiveClient();
    if (!client || !state.llmConfig.model) {
      showError('Please configure and select an LLM provider/model in Settings.');
      return;
    }

    const mode = modeSelect.value === 'rewrite' ? 'rewrite' : 'check';

    runBtn.disabled = true;
    runBtn.textContent = 'Running…';
    try {
      const { responseText, parsed } = await runPromptAgainstText(mode, ruleObjects, text, client);

      if (rawResponseEl) rawResponseEl.textContent = responseText;
      if (parsedResultEl) {
        parsedResultEl.innerHTML = '';
        if (mode === 'check') {
          renderPromptLabViolations(parsedResultEl, parsed.violations || []);
        } else {
          renderPromptLabRewrite(parsedResultEl, parsed.rewrittenText || '', parsed.changeLog || []);
        }
      }
      if (resultsPanel) resultsPanel.classList.remove('hidden');
    } catch (error) {
      console.error('Prompt Lab run failed:', error);
      showError(`Run failed: ${error.message}`);
    } finally {
      runBtn.disabled = false;
      runBtn.textContent = 'Run Against Sample Text';
    }
  }

  function renderPromptLabViolations(container, violations) {
    if (violations.length === 0) {
      const empty = document.createElement('p');
      empty.style.color = 'var(--color-text-secondary)';
      empty.textContent = '✓ No violations found!';
      container.appendChild(empty);
      return;
    }
    violations.forEach((violation) => {
      const rule = rules.find((r) => r.id === violation.ruleId);
      const item = document.createElement('div');
      item.className = `violation-item ${violation.severity || 'warning'}`;

      const header = document.createElement('div');
      header.className = 'violation-header';
      const ruleInfo = document.createElement('div');
      ruleInfo.className = 'violation-rule';
      ruleInfo.textContent = rule ? `${rule.id}: ${rule.title}` : violation.ruleId;
      const severity = document.createElement('span');
      severity.className = `violation-severity ${violation.severity || 'warning'}`;
      severity.textContent = (violation.severity || 'warning').toUpperCase();
      header.appendChild(ruleInfo);
      header.appendChild(severity);
      item.appendChild(header);

      const message = document.createElement('div');
      message.className = 'violation-message';
      message.textContent = violation.message || '';
      item.appendChild(message);

      const textDiv = document.createElement('div');
      textDiv.className = 'violation-text';
      textDiv.textContent = `"${violation.quote || ''}"`;
      item.appendChild(textDiv);

      if (violation.suggestedFix) {
        const rec = document.createElement('div');
        rec.className = 'violation-recommendation';
        rec.innerHTML = `<strong>Suggestion:</strong> ${escapeHtml(violation.suggestedFix)}`;
        item.appendChild(rec);
      }

      container.appendChild(item);
    });
  }

  function renderPromptLabRewrite(container, rewrittenText, changeLog) {
    const rewriteBox = document.createElement('pre');
    rewriteBox.className = 'promptlab-rewrite-output';
    rewriteBox.textContent = rewrittenText;
    container.appendChild(rewriteBox);

    if (changeLog.length === 0) {
      const empty = document.createElement('p');
      empty.style.color = 'var(--color-text-secondary)';
      empty.textContent = '✓ No changes were needed!';
      container.appendChild(empty);
      return;
    }

    changeLog.forEach((change) => {
      const rule = rules.find((r) => r.id === change.ruleId);
      const item = document.createElement('div');
      item.className = 'violation-item info';

      const header = document.createElement('div');
      header.className = 'violation-header';
      const ruleInfo = document.createElement('div');
      ruleInfo.className = 'violation-rule';
      ruleInfo.textContent = rule ? `${rule.id}: ${rule.title}` : change.ruleId;
      header.appendChild(ruleInfo);
      item.appendChild(header);

      const reason = document.createElement('div');
      reason.className = 'violation-message';
      reason.textContent = change.reason || '';
      item.appendChild(reason);

      const original = document.createElement('div');
      original.className = 'violation-text';
      original.textContent = `Before: "${change.original || ''}"`;
      item.appendChild(original);

      const revised = document.createElement('div');
      revised.className = 'violation-recommendation';
      revised.innerHTML = `<strong>After:</strong> ${escapeHtml(change.revised || '')}`;
      item.appendChild(revised);

      container.appendChild(item);
    });
  }

  function displayCheckResults(violations) {
    document.getElementById('error-count').textContent = violations.filter((v) => v.severity === 'error').length.toString();
    document.getElementById('warning-count').textContent = violations.filter((v) => v.severity === 'warning').length.toString();
    document.getElementById('info-count').textContent = violations.filter((v) => v.severity === 'info').length.toString();

    const violationsList = document.getElementById('violations-list');
    if (violationsList) {
      violationsList.innerHTML = '';

      if (violations.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.style.textAlign = 'center';
        emptyMsg.style.color = 'var(--color-text-secondary)';
        emptyMsg.style.padding = 'var(--spacing-2xl)';
        emptyMsg.textContent = '✓ No violations found!';
        violationsList.appendChild(emptyMsg);
      } else {
        violations.forEach((violation) => {
          const rule = rules.find((r) => r.id === violation.ruleId);

          const item = document.createElement('div');
          item.className = `violation-item ${violation.severity}`;

          const header = document.createElement('div');
          header.className = 'violation-header';

          const ruleInfo = document.createElement('div');
          ruleInfo.className = 'violation-rule';
          ruleInfo.textContent = rule ? `${rule.id}: ${rule.title}` : violation.ruleId;

          const severity = document.createElement('span');
          severity.className = `violation-severity ${violation.severity}`;
          severity.textContent = violation.severity.toUpperCase();

          header.appendChild(ruleInfo);
          header.appendChild(severity);
          item.appendChild(header);

          const message = document.createElement('div');
          message.className = 'violation-message';
          message.textContent = violation.message;
          item.appendChild(message);

          const textDiv = document.createElement('div');
          textDiv.className = 'violation-text';
          textDiv.textContent = `"${violation.quote}"`;
          item.appendChild(textDiv);

          if (violation.suggestedFix) {
            const rec = document.createElement('div');
            rec.className = 'violation-recommendation';
            rec.innerHTML = `<strong>Suggestion:</strong> ${escapeHtml(violation.suggestedFix)}`;
            item.appendChild(rec);
          }

          violationsList.appendChild(item);
        });
      }
    }

    highlightCheckViolations(violations);
  }

  function highlightCheckViolations(violations) {
    const highlightDiv = document.getElementById('highlighted-text');
    if (!highlightDiv) return;

    const located = violations
      .map((v) => {
        const start = v.quote ? state.textInput.indexOf(v.quote) : -1;
        if (start === -1) return null;
        return { ...v, start, end: start + v.quote.length };
      })
      .filter(Boolean)
      .sort((a, b) => a.start - b.start);

    let html = '';
    let lastIndex = 0;
    located.forEach((violation) => {
      if (violation.start < lastIndex) return; // overlapping match, skip
      html += escapeHtml(state.textInput.substring(lastIndex, violation.start));
      html += `<span class="violation ${violation.severity}" title="${escapeHtml(violation.message)}">${escapeHtml(violation.quote)}</span>`;
      lastIndex = violation.end;
    });
    html += escapeHtml(state.textInput.substring(lastIndex));

    highlightDiv.innerHTML = html;
  }

  function displayRewriteResults(rewrittenText, changeLog) {
    document.getElementById('error-count').textContent = '0';
    document.getElementById('warning-count').textContent = '0';
    document.getElementById('info-count').textContent = changeLog.length.toString();

    const rewrittenDiv = document.getElementById('rewritten-text');
    if (rewrittenDiv) {
      rewrittenDiv.innerHTML = renderRewriteDiffHtml(state.textInput, rewrittenText);
    }

    const changeLogList = document.getElementById('change-log-list');
    if (!changeLogList) return;
    changeLogList.innerHTML = '';

    if (changeLog.length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.style.textAlign = 'center';
      emptyMsg.style.color = 'var(--color-text-secondary)';
      emptyMsg.style.padding = 'var(--spacing-2xl)';
      emptyMsg.textContent = '✓ No changes were needed!';
      changeLogList.appendChild(emptyMsg);
      return;
    }

    changeLog.forEach((change) => {
      const rule = rules.find((r) => r.id === change.ruleId);

      const item = document.createElement('div');
      item.className = 'violation-item info';

      const header = document.createElement('div');
      header.className = 'violation-header';
      const ruleInfo = document.createElement('div');
      ruleInfo.className = 'violation-rule';
      ruleInfo.textContent = rule ? `${rule.id}: ${rule.title}` : change.ruleId;
      header.appendChild(ruleInfo);
      item.appendChild(header);

      const reason = document.createElement('div');
      reason.className = 'violation-message';
      reason.textContent = change.reason || '';
      item.appendChild(reason);

      const original = document.createElement('div');
      original.className = 'violation-text';
      original.textContent = `Before: "${change.original || ''}"`;
      item.appendChild(original);

      const revised = document.createElement('div');
      revised.className = 'violation-recommendation';
      revised.innerHTML = `<strong>After:</strong> ${escapeHtml(change.revised || '')}`;
      item.appendChild(revised);

      changeLogList.appendChild(item);
    });
  }

  // Word-level diff (Myers-style LCS) so the Rewritten Text panel can show
  // additions/removals inline instead of just the raw output.
  function computeWordDiff(oldWords, newWords) {
    const dp = Array.from({ length: oldWords.length + 1 }, () => new Array(newWords.length + 1).fill(0));
    for (let i = oldWords.length - 1; i >= 0; i--) {
      for (let j = newWords.length - 1; j >= 0; j--) {
        dp[i][j] = oldWords[i] === newWords[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    const ops = [];
    let i = 0;
    let j = 0;
    while (i < oldWords.length && j < newWords.length) {
      if (oldWords[i] === newWords[j]) {
        ops.push({ type: 'equal', text: newWords[j] });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        ops.push({ type: 'remove', text: oldWords[i] });
        i++;
      } else {
        ops.push({ type: 'add', text: newWords[j] });
        j++;
      }
    }
    while (i < oldWords.length) {
      ops.push({ type: 'remove', text: oldWords[i] });
      i++;
    }
    while (j < newWords.length) {
      ops.push({ type: 'add', text: newWords[j] });
      j++;
    }
    return ops;
  }

  function renderRewriteDiffHtml(oldText, newText) {
    const oldWords = oldText.split(/(\s+)/);
    const newWords = newText.split(/(\s+)/);

    // The DP diff is O(n*m); fall back to plain text for very large inputs.
    if (oldWords.length * newWords.length > 250000) {
      return escapeHtml(newText);
    }

    return computeWordDiff(oldWords, newWords)
      .map((op) => {
        if (op.type === 'equal') return escapeHtml(op.text);
        if (op.type === 'remove') return `<span class="diff-removed">${escapeHtml(op.text)}</span>`;
        return `<span class="diff-added">${escapeHtml(op.text)}</span>`;
      })
      .join('');
  }

  function filterRules(query, category) {
    const ruleList = document.getElementById('rule-list');
    if (!ruleList) return;

    const filtered = rules.filter((rule) => {
      const statement = rule.statement || rule.description || '';
      const matchesQuery =
        query === '' ||
        rule.id.includes(query) ||
        rule.title.toLowerCase().includes(query.toLowerCase()) ||
        statement.toLowerCase().includes(query.toLowerCase());

      const matchesCategory = !category || category === 'all' || rule.category === category;

      return matchesQuery && matchesCategory;
    });

    ruleList.innerHTML = '';

    filtered.forEach((rule) => {
      const card = document.createElement('div');
      card.className = 'rule-card';

      const criteriaHtml = rule.detection?.criteria?.length
        ? `<div class="rule-examples">
            <h4>Detection Criteria</h4>
            <ul>${rule.detection.criteria.map((c) => `<li>${c}</li>`).join('')}</ul>
          </div>`
        : '';

      const rewriteHtml = rule.rewrite?.guidance
        ? `<div class="rule-examples">
            <h4>Rewrite Guidance</h4>
            <div class="rule-example-text">${rule.rewrite.guidance}</div>
          </div>`
        : '';

      card.innerHTML = `
        <div class="rule-card-header">
          <div class="rule-id">${rule.id.replace('.', '')}</div>
          <div class="rule-header-info">
            <div class="rule-title">${rule.title}</div>
            <span class="rule-category">${rule.category}</span>
          </div>
        </div>
        <div class="rule-description">${rule.statement || rule.description || ''}</div>
        ${criteriaHtml}
        ${rewriteHtml}
        <div class="rule-examples">
          <h4>Examples</h4>
          <div class="rule-example">
            <div class="rule-example-label">Non-STE:</div>
            <div class="rule-example-text">${rule.examples[0]?.nonSte || ''}</div>
          </div>
          <div class="rule-example">
            <div class="rule-example-label">STE:</div>
            <div class="rule-example-text">${rule.examples[0]?.ste || ''}</div>
          </div>
        </div>
        <div class="rule-reference">
          <strong>Standard Reference:</strong><br>
          ${rule.standardReference.section}<br>
          Page: ${rule.standardReference.page}
        </div>
      `;

      ruleList.appendChild(card);
    });
  }

  function setTheme(theme) {
    if (theme === 'auto') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    localStorage.setItem('theme', theme);
  }

  function applyTheme() {
    const saved = localStorage.getItem('theme') || 'auto';
    const themeSelect = document.getElementById('theme-select');
    if (themeSelect) themeSelect.value = saved;
    setTheme(saved);
  }

  async function testLLMConnection() {
    const btn = document.getElementById('test-connection-btn');
    if (btn) btn.disabled = true;

    const status = document.getElementById('connection-status');
    const provider = document.getElementById('llm-provider').value;
    const endpoint = document.getElementById('llm-endpoint').value;
    const apiKey = document.getElementById('llm-apikey').value;

    try {
      if (provider !== 'ollama' && provider !== 'custom' && !apiKey) {
        throw new Error(`Enter your ${providerLabel(provider)} API key first`);
      }

      const client = getClientForProvider(provider, endpoint, apiKey);
      if (!client) {
        throw new Error(`${providerLabel(provider)} is not yet supported`);
      }

      const isConnected = await client.testConnection();

      if (isConnected && status) {
        // Load models on successful connection
        await loadModelsForClient(client, provider);
        status.className = 'connection-status visible success';
        status.textContent = `✓ Connected to ${providerLabel(provider)} successfully!`;
      } else {
        throw new Error('Connection failed');
      }
    } catch (error) {
      if (status) {
        status.className = 'connection-status visible error';
        status.textContent = `✗ Connection failed: ${error.message}`;
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function saveSettings() {
    const provider = document.getElementById('llm-provider').value;
    const model = document.getElementById('llm-model').value;
    const endpoint = document.getElementById('llm-endpoint').value;
    const apiKey = document.getElementById('llm-apikey').value;

    state.llmConfig = { provider, model, endpoint, apiKey };

    // Ensure the client for the newly saved provider/endpoint/key exists
    getClientForProvider(provider, endpoint, apiKey);

    localStorage.setItem('llmConfig', JSON.stringify(state.llmConfig));

    const status = document.getElementById('connection-status');
    if (status) {
      status.className = 'connection-status visible success';
      status.textContent = `✓ Settings saved! Using ${model} model`;
      setTimeout(() => {
        status.classList.remove('visible');
      }, 3000);
    }
  }

  function loadSettings() {
    const saved = localStorage.getItem('llmConfig');
    if (saved) {
      state.llmConfig = JSON.parse(saved);
    }

    // Populate form
    const provider = document.getElementById('llm-provider');
    const endpoint = document.getElementById('llm-endpoint');
    const apiKey = document.getElementById('llm-apikey');

    if (provider) provider.value = state.llmConfig.provider;
    if (endpoint) endpoint.value = state.llmConfig.endpoint || '';
    if (apiKey) apiKey.value = state.llmConfig.apiKey || '';

    applyProviderUI(state.llmConfig.provider);
  }

  function showLoading(show) {
    const loader = document.getElementById('loading-indicator');
    if (loader) {
      loader.classList.toggle('hidden', !show);
    }
  }

  function clearResults() {
    const violationsList = document.getElementById('violations-list');
    const highlightDiv = document.getElementById('highlighted-text');
    const rewrittenDiv = document.getElementById('rewritten-text');
    const changeLogList = document.getElementById('change-log-list');
    const promptReq = document.getElementById('prompt-inspector-request');
    const promptRes = document.getElementById('prompt-inspector-response');

    if (violationsList) violationsList.innerHTML = '';
    if (highlightDiv) highlightDiv.innerHTML = '';
    if (rewrittenDiv) rewrittenDiv.innerHTML = '';
    if (changeLogList) changeLogList.innerHTML = '';
    if (promptReq) promptReq.textContent = 'No request sent yet.';
    if (promptRes) promptRes.textContent = 'No response yet.';

    document.getElementById('error-count').textContent = '0';
    document.getElementById('warning-count').textContent = '0';
    document.getElementById('info-count').textContent = '0';

    setModeResultsVisibility('check');
  }

  function showError(message) {
    alert(message);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  return {
    init,
  };
})();

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => app.init());
