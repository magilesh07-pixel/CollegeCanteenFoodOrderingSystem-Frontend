const API_BASE_URL = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

function buildApiUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path}`;
}

const TOKEN_KEYS = {
  access: "cb_access_token",
  refresh: "cb_refresh_token",
  user: "cb_user",
};

export class ApiError extends Error {
  constructor(message, { status = 500, code = "API_ERROR", data = {} } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export function getStoredTokens() {
  return {
    accessToken: localStorage.getItem(TOKEN_KEYS.access),
    refreshToken: localStorage.getItem(TOKEN_KEYS.refresh),
    user: (() => {
      try {
        const raw = localStorage.getItem(TOKEN_KEYS.user);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    })(),
  };
}

export function saveAuthStorage({ accessToken, refreshToken, user }) {
  if (accessToken) {
    localStorage.setItem(TOKEN_KEYS.access, accessToken);
  }
  if (refreshToken) {
    localStorage.setItem(TOKEN_KEYS.refresh, refreshToken);
  }
  if (user) {
    localStorage.setItem(TOKEN_KEYS.user, JSON.stringify(user));
  }
}

export function clearAuthStorage() {
  localStorage.removeItem(TOKEN_KEYS.access);
  localStorage.removeItem(TOKEN_KEYS.refresh);
  localStorage.removeItem(TOKEN_KEYS.user);
}

export function decodeJwt(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const parseSegment = (segment) => {
      const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
      const padded = normalized.padEnd(
        normalized.length + ((4 - (normalized.length % 4)) % 4),
        "="
      );
      return JSON.parse(atob(padded));
    };

    const header = parseSegment(parts[0]);
    const payload = parseSegment(parts[1]);
    return { header, payload };
  } catch {
    return null;
  }
}

let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  const { refreshToken } = getStoredTokens();
  if (!refreshToken) {
    return null;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(buildApiUrl("/api/auth/refresh"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) {
        clearAuthStorage();
        return null;
      }

      const data = await res.json();
      saveAuthStorage({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user,
      });
      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest(
  path,
  { method = "GET", body, auth = true, retryOnExpire = true } = {}
) {
  const headers = { "Content-Type": "application/json" };
  const { accessToken } = getStoredTokens();

  if (auth && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response;
  try {
    response = await fetch(buildApiUrl(path), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the CampusBites server. Make sure the API server is running.",
      { status: 0, code: "NETWORK_ERROR" }
    );
  }

  const data = await response.json().catch(() => ({}));

  if (
    response.status === 401 &&
    auth &&
    retryOnExpire &&
    data.code === "TOKEN_EXPIRED"
  ) {
    const nextToken = await refreshAccessToken();
    if (nextToken) {
      return apiRequest(path, {
        method,
        body,
        auth,
        retryOnExpire: false,
      });
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data.message || `Request failed with status ${response.status}`,
      {
        status: response.status,
        code: data.code || "REQUEST_FAILED",
        data,
      }
    );
  }

  return data;
}
