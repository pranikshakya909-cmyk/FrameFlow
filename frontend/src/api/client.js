// One place that talks to the Frameflow backend.
// Every path here starts with /api, which Vite forwards to http://localhost:3000.

async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      // "include" makes the browser send and store the login cookie
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running on port 3000?");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // the response had no JSON body
  }

  if (!response.ok) {
    const message =
      data?.message ||
      (response.status >= 500
        ? "Cannot reach the server. Is the backend running on port 3000?"
        : "Something went wrong");
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  register: ({ name, email, password }) =>
    request("/auth/register", { method: "POST", body: { name, email, password } }),
  login: ({ email, password }) =>
    request("/auth/login", { method: "POST", body: { email, password } }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
};
