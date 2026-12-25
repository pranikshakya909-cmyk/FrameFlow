// One place that talks to the backend. The Vite dev server proxies /api and /uploads
// to http://localhost:3000, so the login cookie is sent automatically.

async function request(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const options = { method, credentials: "include", headers: {} };
  if (body !== undefined) {
    // For FormData the browser sets the Content-Type (with the file boundary) itself.
    if (!isForm) options.headers["Content-Type"] = "application/json";
    options.body = isForm ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error("Cannot reach the server. Is the backend running on port 3000?");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // some responses have no body
  }
  if (!response.ok) {
    const error = new Error(data?.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }
  return data;
}

function query(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) search.set(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : "";
}

export const api = {
  // auth
  register: (formData) => request("/auth/register", { method: "POST", body: formData }),
  login: (credentials) => request("/auth/login", { method: "POST", body: credentials }),
  adminLogin: (credentials) => request("/auth/admin/login", { method: "POST", body: credentials }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),

  // profile
  updateProfile: (formData) => request("/profile", { method: "PUT", body: formData }),
  changePassword: (body) => request("/profile/password", { method: "PUT", body }),

  // frames (posts)
  listPosts: (params = {}) => request(`/posts${query(params)}`),
  getPost: (id) => request(`/posts/${id}`),
  createPost: (formData) => request("/posts", { method: "POST", body: formData }),
  updatePost: (id, formData) => request(`/posts/${id}`, { method: "PUT", body: formData }),
  deletePost: (id) => request(`/posts/${id}`, { method: "DELETE" }),

  setVisibility: (id, visibility) => request(`/posts/${id}/visibility`, { method: "PATCH", body: { visibility } }),

  // comments (timeMarker = second in the video, optional)
  listComments: (postId) => request(`/posts/${postId}/comments`),
  addComment: (postId, body, timeMarker) =>
    request(`/posts/${postId}/comments`, { method: "POST", body: { body, timeMarker } }),
  resolveComment: (id, resolved) => request(`/comments/${id}/resolve`, { method: "PATCH", body: { resolved } }),
  editComment: (id, body) => request(`/comments/${id}`, { method: "PUT", body: { body } }),
  deleteComment: (id) => request(`/comments/${id}`, { method: "DELETE" }),

  // challenges
  listChallenges: () => request("/challenges"),
  getChallenge: (id) => request(`/challenges/${id}`),
  createChallenge: (formData) => request("/challenges", { method: "POST", body: formData }),
  updateChallenge: (id, formData) => request(`/challenges/${id}`, { method: "PUT", body: formData }),
  deleteChallenge: (id) => request(`/challenges/${id}`, { method: "DELETE" }),

  // projects and the task board
  listProjects: () => request("/projects"),
  listDeadlines: () => request("/projects/deadlines"),
  getProject: (id) => request(`/projects/${id}`),
  createProject: (body) => request("/projects", { method: "POST", body }),
  updateProject: (id, body) => request(`/projects/${id}`, { method: "PUT", body }),
  deleteProject: (id) => request(`/projects/${id}`, { method: "DELETE" }),
  setProjectStatus: (id, status) => request(`/projects/${id}/status`, { method: "PATCH", body: { status } }),
  addTask: (projectId, body) => request(`/projects/${projectId}/tasks`, { method: "POST", body }),
  updateTask: (id, body) => request(`/tasks/${id}`, { method: "PUT", body }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),

  // notifications and activity
  listNotifications: () => request("/notifications"),
  readNotifications: () => request("/notifications/read", { method: "PATCH" }),
  listActivity: () => request("/activity"),

  // public portfolio (no login)
  publicPortfolio: (params = {}) => request(`/public/portfolio${query(params)}`),
  publicFrame: (id) => request(`/public/portfolio/${id}`),

  // admin
  listUsers: () => request("/users"),
  changeUserRole: (id, role) => request(`/users/${id}/role`, { method: "PATCH", body: { role } }),
  removeUser: (id) => request(`/users/${id}`, { method: "DELETE" }),
};
