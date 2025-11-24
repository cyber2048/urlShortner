 
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const PUBLIC_BASE_URL =
  import.meta.env.VITE_PUBLIC_BASE_URL || "http://localhost:4000";

export { PUBLIC_BASE_URL };

async function handleResponse(res) {
  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const message = (data && data.message) || "Request failed";
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function fetchLinks() {
  const res = await fetch(`${API_BASE_URL}/api/links`);
  return handleResponse(res);
}

export async function createLink(payload) {
  const res = await fetch(`${API_BASE_URL}/api/links`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  return handleResponse(res);
}

export async function deleteLink(code) {
  const res = await fetch(`${API_BASE_URL}/api/links/${code}`, {
    method: "DELETE"
  });
  return handleResponse(res);
}

export async function fetchLinkStats(code) {
  const res = await fetch(`${API_BASE_URL}/api/links/${code}`);
  return handleResponse(res);
}

export async function healthCheck() {
  const res = await fetch(`${API_BASE_URL}/healthz`);
  return handleResponse(res);
}
