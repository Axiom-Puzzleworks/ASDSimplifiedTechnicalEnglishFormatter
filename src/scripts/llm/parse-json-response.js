// Shared helper: extract JSON from an LLM text response that may be wrapped
// in a ```json ... ``` or ``` ... ``` markdown fence.

function parseJsonResponse(response) {
  let jsonStr = (response || '').trim();

  if (jsonStr.includes('```json')) {
    jsonStr = jsonStr.split('```json')[1].split('```')[0].trim();
  } else if (jsonStr.includes('```')) {
    jsonStr = jsonStr.split('```')[1].split('```')[0].trim();
  }

  return JSON.parse(jsonStr);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { parseJsonResponse };
}
if (typeof window !== 'undefined') {
  window.parseJsonResponse = parseJsonResponse;
}
