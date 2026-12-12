// Small API helper. If the server is not running, callers fall back to offline (localStorage) mode.
const TOKEN_KEY = "moonmoon.hostel.token";
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const setToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } };

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}), ...(options.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(body.error || "Request failed"); e.status = res.status; throw e; }
  return body;
}

export const apiLogin = (p) => request("/auth/login", { method: "POST", body: JSON.stringify(p) });
export const apiRegister = (p) => request("/auth/register", { method: "POST", body: JSON.stringify(p) });
export const apiGetState = () => request("/state");
export const apiPutState = (data) => request("/state", { method: "PUT", body: JSON.stringify({ data }) });
