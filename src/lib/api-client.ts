export class ApiError extends Error {}

export async function apiFetch<T = any>(url: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();

  // For GET requests, append timestamp parameter and no-cache settings to bypass HTTP/Next.js response caching
  let fetchUrl = url;
  if (method === "GET") {
    const separator = url.includes("?") ? "&" : "?";
    fetchUrl = `${url}${separator}_t=${Date.now()}`;
  }

  const res = await fetch(fetchUrl, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data?.error || (res.statusText ? `${res.status} ${res.statusText}` : "Something went wrong"));
  }

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method) && typeof window !== "undefined") {
    // Notify all active listeners and components immediately
    window.dispatchEvent(new CustomEvent("financeos:data-updated"));
    try {
      const bc = new BroadcastChannel("financeos_channel");
      bc.postMessage({ type: "financeos:data-updated", url });
      bc.close();
    } catch {}
  }

  return data;
}
