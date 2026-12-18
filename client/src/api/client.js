const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data.errors;
    throw err;
  }
  return data;
}

export const api = {
  getHealth: () => request("/health"),
  listProjects: () => request("/projects"),
  createProject: (payload) =>
    request("/projects", { method: "POST", body: JSON.stringify(payload) }),
  deleteProject: (id) => request(`/projects/${id}`, { method: "DELETE" }),

  listIssues: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
    ).toString();
    return request(`/issues${qs ? `?${qs}` : ""}`);
  },
  getSummary: (projectId) =>
    request(`/issues/summary${projectId ? `?project=${projectId}` : ""}`),
  createIssue: (payload) =>
    request("/issues", { method: "POST", body: JSON.stringify(payload) }),
  updateIssue: (id, payload) =>
    request(`/issues/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  addComment: (id, payload) =>
    request(`/issues/${id}/comments`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteIssue: (id) => request(`/issues/${id}`, { method: "DELETE" }),
};
