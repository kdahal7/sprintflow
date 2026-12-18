export default function FilterBar({ filters, onChange, viewMode, onViewMode }) {
  return (
    <div className="filter-bar">
      <input
        className="input"
        type="search"
        placeholder="Search by key, title, assignee, or tag..."
        value={filters.q}
        onChange={(e) => onChange({ ...filters, q: e.target.value })}
      />

      <select
        className="select"
        aria-label="Filter by type"
        value={filters.type}
        onChange={(e) => onChange({ ...filters, type: e.target.value })}
      >
        <option value="">All Types</option>
        <option value="bug">Bug</option>
        <option value="task">Task</option>
        <option value="improvement">Improvement</option>
      </select>

      <select
        className="select"
        aria-label="Filter by priority"
        value={filters.priority}
        onChange={(e) => onChange({ ...filters, priority: e.target.value })}
      >
        <option value="">All Priorities</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <button
        className={`btn ${viewMode === "board" ? "btn-primary" : ""}`}
        type="button"
        onClick={() => onViewMode("board")}
      >
        Board
      </button>
      <button
        className={`btn ${viewMode === "list" ? "btn-primary" : ""}`}
        type="button"
        onClick={() => onViewMode("list")}
      >
        List
      </button>
    </div>
  );
}
