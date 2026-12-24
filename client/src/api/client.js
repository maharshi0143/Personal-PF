const configuredApiUrl = import.meta.env.VITE_API_URL || "";

let apiUrl = configuredApiUrl;
if (!apiUrl && import.meta.env.DEV) {
  apiUrl = "http://localhost:5000";
}

export const API_URL = apiUrl.replace(/\/$/, "");

export async function api(path, options = {}) {
  if (!API_URL && !import.meta.env.DEV) {
    throw new Error("API is not configured. Set VITE_API_URL.");
  }

  const token = localStorage.getItem("admin_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token && !options.noAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

export function getToken() {
  return localStorage.getItem("admin_token");
}
export function setToken(token) {
  localStorage.setItem("admin_token", token);
}
export function clearToken() {
  localStorage.removeItem("admin_token");
}
