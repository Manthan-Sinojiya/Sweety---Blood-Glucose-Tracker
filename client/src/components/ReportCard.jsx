// src/components/ReportCard.jsx
import { formatFriendlyRange } from '../helpers/dateLabels';

function fmt(val) {
  return val !== null && val !== undefined ? val : '—';
}

export default function ReportCard({ title, report, showRange = true, children }) {
  const isEmpty = !report || report.count === 0;

  return (
    <div className="report-card card">
      <h3 className="report-card-title">{title}</h3>
      {showRange && (
        <p className="report-card-range">
          {formatFriendlyRange(report?.from, report?.to)}
        </p>
      )}

      {isEmpty ? (
        <p className="empty-state">No readings for this period yet.</p>
      ) : (
        <div className="report-stats">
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
            <span className="stat-value">
              {report.average !== null && report.average !== undefined
                ? Number(report.average).toFixed(1)
                : '—'}{' '}
              <small>mg/dl</small>
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Readings taken</span>
            <span className="stat-value">{report.count}</span>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
