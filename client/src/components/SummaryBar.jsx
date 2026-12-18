export default function SummaryBar({ summary }) {
  const { total = 0, byStatus = {}, byPriority = {}, byType = {} } = summary || {};
  const cards = [
    { label: "Total Issues", value: total },
    { label: "To Do", value: byStatus.todo || 0 },
    { label: "In Progress", value: byStatus.in_progress || 0 },
    { label: "In Review", value: byStatus.review || 0 },
    { label: "Done", value: byStatus.done || 0 },
    { label: "Critical", value: byPriority.critical || 0 },
    { label: "Bugs", value: byType.bug || 0 },
  ];

  return (
    <section className="summary-grid" aria-label="Sprint metrics summary">
      {cards.map((c) => (
        <div className="stat-card" key={c.label}>
          <div className="stat-label">{c.label}</div>
          <div className="stat-value">{c.value}</div>
        </div>
      ))}
    </section>
  );
}
