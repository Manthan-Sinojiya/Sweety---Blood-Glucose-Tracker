// src/components/ReportCard.jsx
// Displays a single period report with plain labels and friendly date range.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatFriendlyDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatFriendlyRange(from, to) {
  if (!from || !to) return '';
  if (from === to) return formatFriendlyDate(from);
  const [y1, m1, d1] = from.split('-').map(Number);
  const [y2, m2, d2] = to.split('-').map(Number);
  if (y1 === y2) {
    return `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]} ${y1}`;
  }
  return `${formatFriendlyDate(from)} – ${formatFriendlyDate(to)}`;
}

function fmt(val) {
  return val !== null && val !== undefined ? val : '—';
}

export default function ReportCard({ title, report, children }) {
  const isEmpty = !report || report.count === 0;

  return (
    <div className="report-card card">
      <h3 className="report-card-title">{title}</h3>
      <p className="report-card-range">
        {formatFriendlyRange(report?.from, report?.to)}
      </p>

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
            <span className="stat-value">{fmt(report.average)} <small>mg/dl</small></span>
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
