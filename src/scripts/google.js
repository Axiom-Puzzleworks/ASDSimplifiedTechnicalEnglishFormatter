// Google (Gemini) LLM Provider
// API reference: https://ai.google.dev/api (Gemini API, API-key auth)

class GoogleClient {
  constructor(apiKey = '', endpoint = 'https://generativelanguage.googleapis.com/v1beta') {
    this.apiKey = apiKey;
    this.endpoint = endpoint;
    this.timeout = 300000; // consolidated prompts can run 10k+ tokens; allow up to 5 minutes
  }

  _url(path) {
    const separator = path.includes('?') ? '&' : '?';
    return `${this.endpoint}${path}${separator}key=${encodeURIComponent(this.apiKey)}`;
  }

  /**
   * Get list of available models from the Gemini API
   */
  async getModels() {
    try {
      const response = await fetch(this._url('/models'), {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(this.timeout),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return (data.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map((m) => ({ name: (m.name || '').replace(/^models\//, '') }));
    } catch (error) {
      console.error('Failed to fetch Google models:', error);
      throw new Error(`Failed to connect to Google at ${this.endpoint}`);
    }
  }

  /**
   * Test connection to the Gemini API
   */
  async testConnection() {
    if (!this.apiKey) return false;

    try {
      const response = await fetch(this._url('/models'), {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Send a single prompt to Gemini and return the raw text response.
   * @param {Object} params
   * @param {string} params.prompt - Full prompt text (already assembled by prompts.js)
   * @param {string} params.model - The model to use
   * @returns {Promise<string>} Raw model response text
   */
  async complete({ prompt, model }) {
    const response = await fetch(this._url(`/models/${model}:generateContent`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 },
      }),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const blockReason = data.promptFeedback?.blockReason;
    if (blockReason) {
      throw new Error(`Blocked by Google safety filters (${blockReason})`);
    }

    const parts = data.candidates?.[0]?.content?.parts || [];
    return parts.map((p) => p.text || '').join('');
  }
}

// Export for use in app
window.GoogleClient = GoogleClient;
