// src/components/ReportCard.jsx
import { formatFriendlyRange } from '../helpers/dateLabels';
import { getReadingLevel } from './ReadingList';

function fmt(val) {
  return val !== null && val !== undefined ? val : '—';
}

function LevelBadge({ value }) {
  if (value === null || value === undefined) return null;
  const level = getReadingLevel(Math.round(Number(value)));
  return <span className={`level-badge level-badge-${level.key}`}>{level.label}</span>;
}

export default function ReportCard({ title, report, showRange = true, children }) {
  const isEmpty = !report || report.count === 0;

  return (
    <div className="report-card card">
      <div className="report-card-head">
        <div>
          <h2 className="report-card-title">{title}</h2>
          {showRange && (
            <p className="report-card-range">
              {formatFriendlyRange(report?.from, report?.to)}
            </p>
          )}
        </div>
      </div>

      {isEmpty ? (
        <div className="empty-state-box">
          <span className="empty-state-icon" aria-hidden="true">📭</span>
          <p className="empty-state">No readings for this period yet.</p>
        </div>
      ) : (
        <div className="report-stats-4">
          <div className="stat">
            <span className="stat-label"><span aria-hidden="true">⬆️</span> Highest</span>
            <span className="stat-value">{fmt(report.highest)} <small>mg/dl</small></span>
            <LevelBadge value={report.highest} />
          </div>
          <div className="stat">
            <span className="stat-label"><span aria-hidden="true">⬇️</span> Lowest</span>
            <span className="stat-value">{fmt(report.lowest)} <small>mg/dl</small></span>
            <LevelBadge value={report.lowest} />
          </div>
          <div className="stat">
            <span className="stat-label"><span aria-hidden="true">📊</span> Average</span>
            <span className="stat-value">
              {report.average !== null && report.average !== undefined
                ? Number(report.average).toFixed(1)
                : '—'}{' '}
              <small>mg/dl</small>
            </span>
            <LevelBadge value={report.average} />
          </div>
          <div className="stat">
            <span className="stat-label"><span aria-hidden="true">🔢</span> Readings taken</span>
            <span className="stat-value">{report.count}</span>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
