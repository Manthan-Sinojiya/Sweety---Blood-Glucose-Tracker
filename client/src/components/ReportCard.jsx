// src/components/ReportCard.jsx
// Displays a single period report (daily / month-to-date / previous month).

function fmt(val) {
  return val !== null && val !== undefined ? val : '—';
}

export default function ReportCard({ title, report, children }) {
  const isEmpty = !report || report.count === 0;

  return (
    <div className="report-card">
      <h3 className="report-card-title">{title}</h3>
      <p className="report-card-range">
        {report?.from} → {report?.to}
      </p>

      {isEmpty ? (
        <p className="empty-state">No readings for this period yet.</p>
      ) : (
        <div className="report-stats">
          <div className="stat">
            <span className="stat-label">Count</span>
            <span className="stat-value">{report.count}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Highest</span>
            <span className="stat-value">{fmt(report.highest)} <small>mg/dl</small></span>
          </div>
          <div className="stat">
            <span className="stat-label">Lowest</span>
            <span className="stat-value">{fmt(report.lowest)} <small>mg/dl</small></span>
          </div>
          <div className="stat">
            <span className="stat-label">Average</span>
            <span className="stat-value">{fmt(report.average)} <small>mg/dl</small></span>
          </div>
        </div>
      )}

      {/* Optional extra content (e.g. the daily reading list) */}
      {children}
    </div>
  );
}
