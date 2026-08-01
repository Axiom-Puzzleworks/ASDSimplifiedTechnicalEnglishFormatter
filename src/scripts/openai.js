// OpenAI LLM Provider
// API reference: https://platform.openai.com/docs/api-reference/chat

class OpenAIClient {
  constructor(apiKey = '', endpoint = 'https://api.openai.com/v1') {
    this.apiKey = apiKey;
    this.endpoint = endpoint;
    this.timeout = 300000; // consolidated prompts can run 10k+ tokens; allow up to 5 minutes
  }

  _headers() {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.apiKey}`,
    };
  }

  /**
   * Get list of available models from the OpenAI API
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
      console.error('Failed to fetch OpenAI models:', error);
      throw new Error(`Failed to connect to OpenAI at ${this.endpoint}`);
    }
  }

  /**
   * Test connection to the OpenAI API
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
   * Send a single prompt to OpenAI and return the raw text response.
   * @param {Object} params
   * @param {string} params.prompt - Full prompt text (already assembled by prompts.js)
   * @param {string} params.model - The model to use
   * @returns {Promise<string>} Raw model response text
   */
  async complete({ prompt, model }) {
    const response = await fetch(`${this.endpoint}/chat/completions`, {
      method: 'POST',
      headers: this._headers(),
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
      }),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  }
}

// Export for use in app
window.OpenAIClient = OpenAIClient;
