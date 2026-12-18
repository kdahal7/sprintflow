import { useCallback, useEffect, useState } from "react";
import { api } from "./api/client.js";
import Header from "./components/Header.jsx";
import SummaryBar from "./components/SummaryBar.jsx";
import FilterBar from "./components/FilterBar.jsx";
import KanbanBoard from "./components/KanbanBoard.jsx";
import IssueModal from "./components/IssueModal.jsx";
import CreateIssueModal from "./components/CreateIssueModal.jsx";
import CreateProjectModal from "./components/CreateProjectModal.jsx";

export default function App() {
  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [summary, setSummary] = useState({});
  const [dbConnected, setDbConnected] = useState(false);
  const [selectedProject, setSelectedProject] = useState("");
  const [filters, setFilters] = useState({ q: "", type: "", priority: "" });
  const [viewMode, setViewMode] = useState("board");
  const [activeIssue, setActiveIssue] = useState(null);
  const [showNewIssue, setShowNewIssue] = useState(false);
  const [showNewProject, setShowNewProject] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [healthRes, projRes, issueRes, sumRes] = await Promise.all([
        api.getHealth().catch(() => ({ database: "disconnected" })),
        api.listProjects(),
        api.listIssues({ project: selectedProject, ...filters }),
        api.getSummary(selectedProject),
      ]);
      setDbConnected(healthRes.database === "connected");
      setProjects(projRes.projects);
      setIssues(issueRes.issues);
      setSummary(sumRes);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load SprintFlow data");
    } finally {
      setLoading(false);
    }
  }, [selectedProject, filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function runAction(fn) {
    try {
      setError("");
      await fn();
      await loadData();
    } catch (err) {
      setError(err.message || "Operation failed");
      throw err;
    }
  }

  async function handleMoveStatus(id, nextStatus) {
    await runAction(() => api.updateIssue(id, { status: nextStatus }));
  }

  async function handleUpdateIssue(id, payload) {
    await runAction(async () => {
      const res = await api.updateIssue(id, payload);
      setActiveIssue(res.issue);
    });
  }

  async function handleAddComment(id, payload) {
    await runAction(async () => {
      const res = await api.addComment(id, payload);
      setActiveIssue(res.issue);
    });
  }

  async function handleDeleteIssue(id) {
    await runAction(async () => {
      await api.deleteIssue(id);
      setActiveIssue(null);
    });
  }

  return (
    <div className="app-shell">
      <Header
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        onOpenNewProject={() => setShowNewProject(true)}
        onOpenNewIssue={() => setShowNewIssue(true)}
        dbConnected={dbConnected}
      />

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button className="btn btn-sm" type="button" onClick={() => setError("")}>
            Dismiss
          </button>
        </div>
      )}

      <SummaryBar summary={summary} />

      <FilterBar
        filters={filters}
        onChange={setFilters}
        viewMode={viewMode}
        onViewMode={setViewMode}
      />

      {loading ? (
        <div className="empty-state">Loading SprintFlow workspace...</div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          No projects yet. Click <strong>+ Project</strong> above (or run <code>npm run seed</code> in <code>server/</code>) to get started.
        </div>
      ) : viewMode === "board" ? (
        <KanbanBoard
          issues={issues}
          onSelectIssue={setActiveIssue}
          onMoveStatus={handleMoveStatus}
        />
      ) : (
        <div className="table-wrap">
          <table className="issue-table">
            <thead>
              <tr>
                <th>Key</th>
                <th>Title</th>
                <th>Type</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assignee</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((item) => (
                <tr key={item._id} onClick={() => setActiveIssue(item)}>
                  <td className="issue-key">{item.issueKey}</td>
                  <td>{item.title}</td>
                  <td><span className={`badge type-${item.type}`}>{item.type}</span></td>
                  <td><span className={`badge prio-${item.priority}`}>{item.priority}</span></td>
                  <td>{item.status.replace("_", " ")}</td>
                  <td>{item.assignee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeIssue && (
        <IssueModal
          issue={activeIssue}
          onClose={() => setActiveIssue(null)}
          onUpdate={handleUpdateIssue}
          onAddComment={handleAddComment}
          onDelete={handleDeleteIssue}
        />
      )}

      {showNewIssue && (
        <CreateIssueModal
          projects={projects}
          defaultProject={selectedProject}
          onClose={() => setShowNewIssue(false)}
          onCreate={(payload) => runAction(() => api.createIssue(payload))}
        />
      )}

      {showNewProject && (
        <CreateProjectModal
          onClose={() => setShowNewProject(false)}
          onCreate={(payload) => runAction(() => api.createProject(payload))}
        />
      )}
    </div>
  );
}
