// src/components/reports/ReportCard.jsx
import { formatFriendlyRange } from '../../utils/date';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import StatCard from '../ui/StatCard';

export default function ReportCard({ title, report, showRange = true, children }) {
  const isEmpty = !report || report.count === 0;

  return (
    <Card className="report-card">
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
        <EmptyState icon="📭" message="No readings for this period yet." />
      ) : (
        <div className="report-stats-4">
          <StatCard label="Highest" icon="⬆️" value={report.highest} />
          <StatCard label="Lowest" icon="⬇️" value={report.lowest} />
          <StatCard label="Average" icon="📊" value={report.average} decimals={1} />
          <StatCard label="Readings taken" icon="🔢" value={report.count} unit="" showBadge={false} />
        </div>
      )}

      {children}
    </Card>
  );
}
