const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in_progress", label: "In Progress" },
  { key: "review", label: "In Review" },
  { key: "done", label: "Done" },
];

export default function KanbanBoard({ issues, onSelectIssue, onMoveStatus }) {
  return (
    <div className="board-grid">
      {COLUMNS.map((col, colIdx) => {
        const colIssues = issues.filter((i) => i.status === col.key);
        return (
          <section className="kanban-col" key={col.key}>
            <div className="col-header">
              <span>{col.label}</span>
              <span className="col-count">{colIssues.length}</span>
            </div>

            {colIssues.length === 0 ? (
              <div className="empty-state">No issues here</div>
            ) : (
              colIssues.map((issue) => (
                <article
                  key={issue._id}
                  className="issue-card"
                  onClick={() => onSelectIssue(issue)}
                >
                  <div className="issue-card-top">
                    <span className="issue-key">{issue.issueKey}</span>
                    <span className={`badge prio-${issue.priority}`}>{issue.priority}</span>
                  </div>

                  <h3 className="issue-title">{issue.title}</h3>

                  <div className="badge-row">
                    <span className={`badge type-${issue.type}`}>{issue.type}</span>
                    {issue.tags?.slice(0, 3).map((tag) => (
                      <span className="badge" key={tag} style={{ background: "#0f172a", color: "#cbd5e1" }}>
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="issue-footer">
                    <span>{issue.assignee || "Unassigned"}</span>
                    <div className="card-move-btns" onClick={(e) => e.stopPropagation()}>
                      {colIdx > 0 && (
                        <button
                          className="btn btn-sm"
                          type="button"
                          title={`Move to ${COLUMNS[colIdx - 1].label}`}
                          onClick={() => onMoveStatus(issue._id, COLUMNS[colIdx - 1].key)}
                        >
                          &larr;
                        </button>
                      )}
                      {colIdx < COLUMNS.length - 1 && (
                        <button
                          className="btn btn-sm"
                          type="button"
                          title={`Move to ${COLUMNS[colIdx + 1].label}`}
                          onClick={() => onMoveStatus(issue._id, COLUMNS[colIdx + 1].key)}
                        >
                          &rarr;
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}
