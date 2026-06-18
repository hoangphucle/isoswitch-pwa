const DEV_FALLBACK =
  import.meta.env.DEV && import.meta.env.VITE_API_FALLBACK !== "false";

async function parseResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: data.error || `HTTP ${res.status}`,
      status: res.status,
    };
  }
  return { ok: true, ...data };
}

export async function apiFetch(path, { method = "POST", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`/api/${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (res.status === 404 && DEV_FALLBACK) {
      return { ok: false, error: "API_NOT_AVAILABLE", status: 404 };
    }

    return parseResponse(res);
  } catch {
    if (DEV_FALLBACK) {
      return { ok: false, error: "API_NOT_AVAILABLE", status: 0 };
    }
    return { ok: false, error: "Không kết nối được máy chủ" };
  }
}

export function isApiUnavailable(result) {
  return result?.error === "API_NOT_AVAILABLE";
}
