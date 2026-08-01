// Anthropic (Claude) LLM Provider
// API reference: https://platform.claude.com/docs/en/api/messages

class AnthropicClient {
  constructor(apiKey = '', endpoint = 'https://api.anthropic.com/v1') {
    this.apiKey = apiKey;
    this.endpoint = endpoint;
    this.timeout = 300000; // consolidated prompts can run 10k+ tokens; allow up to 5 minutes
    this.apiVersion = '2023-06-01';
  }

  _headers() {
    return {
      'Content-Type': 'application/json',
      'x-api-key': this.apiKey,
      'anthropic-version': this.apiVersion,
      // Required for direct browser calls to the Anthropic API (this app has
      // no backend proxy; the user's own key never leaves their machine).
      'anthropic-dangerous-direct-browser-access': 'true',
    };
  }

  /**
   * Get list of available models from the Anthropic API
   */
  async getModels() {
    try {
      const response = await fetch(`${this.endpoint}/models`, {
        method: 'GET',
        headers: this._headers(),
        signal: AbortSignal.timeout(this.timeout),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return (data.data || []).map((m) => ({ name: m.id }));
    } catch (error) {
      console.error('Failed to fetch Anthropic models:', error);
      throw new Error(`Failed to connect to Anthropic at ${this.endpoint}`);
    }
  }

  /**
   * Test connection to the Anthropic API
   */
  async testConnection() {
    if (!this.apiKey) return false;

    try {
      const response = await fetch(`${this.endpoint}/models`, {
        method: 'GET',
        headers: this._headers(),
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Send a single prompt to Claude and return the raw text response.
   * @param {Object} params
   * @param {string} params.prompt - Full prompt text (already assembled by prompts.js)
   * @param {string} params.model - The model to use
   * @returns {Promise<string>} Raw model response text
   */
  async complete({ prompt, model }) {
    const response = await fetch(`${this.endpoint}/messages`, {
      method: 'POST',
      headers: this._headers(),
      body: JSON.stringify({
        model,
        max_tokens: 8192,
        messages: [{ role: 'user', content: prompt }],
      }),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const textBlock = (data.content || []).find((block) => block.type === 'text');
    return textBlock?.text || '';
  }
}

// Export for use in app
window.AnthropicClient = AnthropicClient;
