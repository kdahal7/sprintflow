import { useState } from "react";

export default function IssueModal({ issue, onClose, onUpdate, onAddComment, onDelete }) {
  const [form, setForm] = useState({
    title: issue.title,
    description: issue.description || "",
    type: issue.type,
    priority: issue.priority,
    status: issue.status,
    assignee: issue.assignee || "Unassigned",
    resolutionNote: issue.resolutionNote || "",
  });
  const [commentAuthor, setCommentAuthor] = useState("Kaushal");
  const [commentText, setCommentText] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdate(issue._id, form);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSaving(true);
    try {
      await onAddComment(issue._id, { author: commentAuthor, text: commentText });
      setCommentText("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {issue.issueKey} &middot; {issue.project?.name || "Project"}
          </h2>
          <button className="btn btn-sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSave}>
          <div className="field">
            <label>Title</label>
            <input
              className="input"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">In Review</option>
                <option value="done">Done</option>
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
              <label>Assignee</label>
              <input
                className="input"
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>Resolution Note</label>
            <input
              className="input"
              placeholder="Summary of fix or decision..."
              value={form.resolutionNote}
              onChange={(e) => setForm({ ...form, resolutionNote: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            <button
              className="btn btn-danger"
              type="button"
              onClick={() => onDelete(issue._id)}
              disabled={saving}
            >
              Delete Issue
            </button>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>

        <hr style={{ borderColor: "#334155", margin: "18px 0" }} />

        <div>
          <h3 style={{ margin: "0 0 8px", fontSize: "0.95rem" }}>
            Triage Comments ({issue.comments?.length || 0})
          </h3>

          <form className="form-stack" onSubmit={handleComment}>
            <div className="form-row">
              <input
                className="input"
                placeholder="Your name"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                required
              />
              <button className="btn" type="submit" disabled={saving}>
                Add Comment
              </button>
            </div>
            <input
              className="input"
              placeholder="Write a triage note..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              required
            />
          </form>

          <div className="comments-list">
            {(issue.comments || []).map((c, idx) => (
              <div className="comment-item" key={c._id || idx}>
                <strong>{c.author}</strong>: {c.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
