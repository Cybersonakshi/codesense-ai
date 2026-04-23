const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export async function reviewCode(code, language) {
  const response = await fetch(`${BACKEND_URL}/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Server error");
  }

  return data;
}
