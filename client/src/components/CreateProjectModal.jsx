import { useState } from "react";

export default function CreateProjectModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    name: "",
    key: "",
    description: "",
    lead: "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreate(form);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>New Project</h2>
          <button className="btn btn-sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="field">
              <label>Project Name</label>
              <input
                className="input"
                required
                minLength={2}
                placeholder="e.g., Core API"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Key (2–6 uppercase letters)</label>
              <input
                className="input"
                required
                pattern="[A-Za-z]{2,6}"
                placeholder="e.g., API"
                value={form.key}
                onChange={(e) => setForm({ ...form, key: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <div className="field">
            <label>Lead</label>
            <input
              className="input"
              placeholder="e.g., Kaushal Dahal"
              value={form.lead}
              onChange={(e) => setForm({ ...form, lead: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              rows={2}
              placeholder="Brief project summary..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Project"}
          </button>
        </form>
      </div>
    </div>
  );
}
