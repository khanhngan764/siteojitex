/**
 * Browser-side API client. Every call is made against the Express backend
 * (`/api/*`): Vite proxies it in development, Express serves the built app in
 * production, so a relative URL works in both modes.
 */
const API_BASE = '/api';

export class ApiError extends Error {
  constructor(code, status, errors = null, cause = null) {
    super(`API request failed: ${code}`);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.errors = errors;
    this.cause = cause;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch (cause) {
    throw new ApiError('network_error', 0, null, cause);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON body (or empty) — handled below as an HTTP error.
  }

  if (!response.ok || payload === null || payload.ok === false) {
    throw new ApiError(
      payload && payload.error ? payload.error : `http_${response.status}`,
      response.status,
      payload && payload.errors ? payload.errors : null
    );
  }
  return payload;
}

/**
 * One round-trip that returns everything the page renders:
 * products (+ filters), news, members (+ map) and hero statistics.
 */
export function getBootstrap() {
  return request('/bootstrap');
}

/**
 * Simulated contact request. The backend validates the payload, stores it in
 * memory and returns a receipt — no email / CRM is contacted.
 */
export function sendContact(payload) {
  return request('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}
