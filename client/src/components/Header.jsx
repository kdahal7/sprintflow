export default function Header({
  projects,
  selectedProject,
  onSelectProject,
  onOpenNewProject,
  onOpenNewIssue,
  dbConnected,
}) {
  return (
    <header className="topbar">
      <div className="brand-group">
        <div className="brand-logo">SF</div>
        <div>
          <h1>SprintFlow</h1>
          <p>Team Task &amp; Bug Triage Board</p>
        </div>
      </div>

      <div className="topbar-actions">
        <span className={`health-pill ${dbConnected ? "health-ok" : "health-bad"}`}>
          MongoDB: {dbConnected ? "Connected" : "Disconnected"}
        </span>

        <select
          className="select"
          aria-label="Filter by project"
          value={selectedProject}
          onChange={(e) => onSelectProject(e.target.value)}
        >
          <option value="">All Projects ({projects.length})</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              [{p.key}] {p.name} ({p.openCount} open)
            </option>
          ))}
        </select>

        <button className="btn" type="button" onClick={onOpenNewProject}>
          + Project
        </button>
        <button
          className="btn btn-primary"
          type="button"
          onClick={onOpenNewIssue}
          disabled={projects.length === 0}
        >
          + New Issue
        </button>
      </div>
    </header>
  );
}
