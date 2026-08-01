// Ollama LLM Provider

class OllamaClient {
  constructor(endpoint = 'http://localhost:11434') {
    this.endpoint = endpoint;
    this.timeout = 300000; // consolidated prompts can run 10k+ tokens; allow up to 5 minutes
  }

  /**
   * Get list of available models from Ollama
   */
  async getModels() {
    try {
      const response = await fetch(`${this.endpoint}/api/tags`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(this.timeout),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return data.models || [];
    } catch (error) {
      console.error('Failed to fetch Ollama models:', error);
      throw new Error(`Failed to connect to Ollama at ${this.endpoint}`);
    }
  }

  /**
   * Test connection to Ollama
   */
  async testConnection() {
    try {
      const response = await fetch(`${this.endpoint}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Send a single prompt to Ollama and return the raw text response.
   * @param {Object} params
   * @param {string} params.prompt - Full prompt text (already assembled by prompts.js)
   * @param {string} params.model - The model to use
   * @returns {Promise<string>} Raw model response text
   */
  async complete({ prompt, model }) {
    const response = await fetch(`${this.endpoint}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        temperature: 0.2,
      }),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.response;
  }
}

// Export for use in app
window.OllamaClient = OllamaClient;
