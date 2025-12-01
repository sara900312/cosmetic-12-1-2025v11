/**
 * Safe Response Parser
 * Reads response body ONLY ONCE
 * Never calls both text() and json()
 * Handles errors gracefully
 */

/**
 * Parse response safely - single read guaranteed
 * @param {Response} res - Fetch Response object
 * @param {Function} onLog - Optional logging callback (receives string only)
 * @returns {Promise<Object>} Parsed response data
 */
export async function parseResponseOnce(res, onLog) {
  try {
    // Validate response object
    if (!res || typeof res.text !== 'function') {
      const error = 'Invalid response object';
      if (onLog) onLog(`❌ ${error}`);
      return {
        success: false,
        error: error,
        httpStatus: 0,
      };
    }

    const httpStatus = res.status;

    // Read body ONLY ONCE
    const text = await res.text();

    // Empty response handling
    if (!text) {
      const error = 'Empty response from server';
      if (onLog) onLog(`❌ ${error}`);
      return {
        success: false,
        error: error,
        httpStatus: httpStatus,
      };
    }

    // Try to parse JSON
    let data;
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      // JSON parse failed - return raw text as error
      const errorMsg = `Invalid JSON response (${parseError.message})`;
      if (onLog) onLog(`❌ ${errorMsg}: ${text.substring(0, 100)}`);
      return {
        success: false,
        error: errorMsg,
        httpStatus: httpStatus,
        raw: text,
      };
    }

    // Check HTTP status
    if (!res.ok) {
      const errorMsg = data.error || `Server error: ${httpStatus}`;
      if (onLog) onLog(`❌ ${errorMsg}`);
      return {
        success: false,
        error: errorMsg,
        httpStatus: httpStatus,
        data: data,
      };
    }

    // Success case
    if (onLog && data.message) {
      onLog(`✓ ${data.message}`);
    }

    return {
      success: data.success === true,
      error: data.error || null,
      httpStatus: httpStatus,
      data: data,
      inserted: data.inserted || 0,
      failed: data.failed || 0,
      errors: data.errors || [],
      message: data.message || '',
    };
  } catch (error) {
    // Catch-all for any unexpected errors
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    if (onLog) onLog(`❌ Error parsing response: ${errorMsg}`);
    return {
      success: false,
      error: errorMsg,
      httpStatus: 0,
    };
  }
}

export default parseResponseOnce;
