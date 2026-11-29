// src/pages/Reports.jsx
import { useState } from 'react';
import { SLOT_LABELS } from '../constants/readings';
import { todayLocal, buildReportLabel } from '../utils/date';
import { useReports } from '../hooks/useReports';
import PageLayout from '../components/layout/PageLayout';
import PageMeta from '../components/layout/PageMeta';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { ReportSkeleton, ChartSkeleton } from '../components/ui/Skeleton';
import ReportTabs from '../components/reports/ReportTabs';
import ReportCard from '../components/reports/ReportCard';
import GlucoseChart from '../components/charts/GlucoseChart';

export default function Reports() {
  const [date, setDate] = useState(todayLocal());
  const [activeTab, setActiveTab] = useState('daily');
  const { reports, chartData, loading, error, refetch } = useReports(date);

  const month = date.slice(0, 7);
  const dailyTitle = reports?.daily ? buildReportLabel(reports.daily.from, todayLocal()) : '';

  return (
    <PageLayout activeTab="reports">
      <PageMeta title="Reports – Sweety" noindex />
      <div className="reports-page">
        <Card className="reports-header">
          <div>
            <h1>Reports</h1>
            <p className="reports-sub">Clear summaries of your blood sugar readings</p>
          </div>
          <div className="reports-actions">
            <div className="date-picker-row">
              <label htmlFor="reports-date">Date</label>
              <input
                id="reports-date"
                type="date"
                value={date}
                max={todayLocal()}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="no-print"
              onClick={() => window.print()}
            >
              🖨️ Print / Save as PDF
            </Button>
          </div>
        </Card>

        <ReportTabs activeTab={activeTab} onChange={setActiveTab} />

        {loading && (
          <>
            <ReportSkeleton />
            <ChartSkeleton />
          </>
        )}
        <Alert message={error} onRetry={error ? refetch : undefined} />

        {!loading && reports && (
          <div className="report-panel">
            {activeTab === 'daily' && (
              <ReportCard title={dailyTitle} report={reports.daily} showRange={false}>
                {reports.daily.readings && reports.daily.readings.length > 0 && (
                  <div className="daily-table-wrap">
                    <table className="daily-table">
                      <thead>
                        <tr>
                          <th>Time of day</th>
                          <th>Value</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports.daily.readings.map((r) => (
                          <tr key={r.id}>
                            <td>{SLOT_LABELS[r.slot] || r.slot}</td>
                            <td><strong>{r.value} mg/dl</strong></td>
                            <td><Badge value={r.value} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </ReportCard>
            )}

            {activeTab === 'monthToDate' && (
              <ReportCard title="Month to date" report={reports.monthToDate} />
            )}

            {activeTab === 'previousMonth' && (
              <ReportCard title="Last month" report={reports.previousMonth} />
            )}
          </div>
        )}

        {!loading && !error && (
          <GlucoseChart month={month} data={chartData} />
        )}
      </div>
    </PageLayout>
  );
}
