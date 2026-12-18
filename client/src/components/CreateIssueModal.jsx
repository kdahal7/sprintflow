import { useState } from "react";

export default function CreateIssueModal({ projects, defaultProject, onClose, onCreate }) {
  const [form, setForm] = useState({
    project: defaultProject || projects[0]?._id || "",
    title: "",
    description: "",
    type: "bug",
    priority: "medium",
    status: "todo",
    assignee: "",
    tagsText: "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const tags = form.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await onCreate({
        project: form.project,
        title: form.title,
        description: form.description,
        type: form.type,
        priority: form.priority,
        status: form.status,
        assignee: form.assignee || "Unassigned",
        tags,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Task / Bug</h2>
          <button className="btn btn-sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label>Project</label>
            <select
              className="select"
              required
              value={form.project}
              onChange={(e) => setForm({ ...form, project: e.target.value })}
            >
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  [{p.key}] {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Title</label>
            <input
              className="input"
              required
              minLength={3}
              placeholder="e.g., Fix 409 conflict during workspace setup"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              rows={3}
              placeholder="Steps to reproduce or acceptance notes..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Type</label>
              <select
                className="select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="bug">Bug</option>
                <option value="task">Task</option>
                <option value="improvement">Improvement</option>
              </select>
            </div>
            <div className="field">
              <label>Priority</label>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Assignee</label>
              <input
                className="input"
                placeholder="e.g., Kaushal"
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Tags (comma-separated)</label>
              <input
                className="input"
                placeholder="api, auth, ui"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              />
            </div>
          </div>

          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Issue"}
          </button>
        </form>
      </div>
    </div>
  );
}
