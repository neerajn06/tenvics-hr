const BASE = "/api";

async function request(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    if (res.status === 0 || !res.headers.get("content-type")?.includes("json")) {
      throw new Error("Server unavailable. Make sure the backend is running on port 3000.");
    }
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      throw new Error(data.error || `Request failed (${res.status})`);
    } catch {
      throw new Error(`Server error (${res.status})`);
    }
  }
  const text = await res.text();
  if (!text) return null;
  return JSON.parse(text);
}

export const api = {
  get: (path: string) => request(path),
  post: (path: string, body: unknown) =>
    request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path: string, body: unknown) =>
    request(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: (path: string) => request(path, { method: "DELETE" }),
};
