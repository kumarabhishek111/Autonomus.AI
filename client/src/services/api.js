const API_BASE = import.meta.env.VITE_API_URL || "/api";
export const TOKEN_STORAGE_KEY = "jobagent_token";

/**
 * Shared fetch wrapper for talking to the Express backend.
 * Automatically attaches the JWT Bearer token when present.
 */
export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}
