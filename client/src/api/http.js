const API_BASE = (process.env.REACT_APP_API_URL || "/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function toQueryString(params = {}) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    qs.set(key, String(value));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

async function request(path, { method = "GET", body, signal } = {}) {
  const options = {
    method,
    signal,
    headers: { Accept: "application/json" }
  };

  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Не удалось связаться с сервером. Проверьте, запущен ли API.", 0);
  }

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || `Ошибка запроса (${response.status})`,
      response.status,
      payload?.error?.details || null
    );
  }

  return payload;
}

export const http = {
  get: (path, params) => request(`${path}${toQueryString(params)}`),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  remove: (path) => request(path, { method: "DELETE" })
};
