
const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export type BackendStatus =
  | "checking"
  | "waking"
  | "online"
  | "offline";

const HEALTH_URL = `${API_URL}/api/health`;

export async function checkBackendHealth(): Promise<boolean> {
  const controller = new AbortController();

  const timeout = window.setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    const response = await fetch(HEALTH_URL, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) return false;

    return response.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeout);
  }
}
