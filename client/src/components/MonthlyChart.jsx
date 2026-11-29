// src/components/MonthlyChart.jsx
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonthTitle(monthStr) {
  if (!monthStr) return '';
  const [y, m] = monthStr.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

function formatDayTick(dateStr) {
  if (!dateStr) return '';
  return String(Number(dateStr.split('-')[2]));
}

export default function MonthlyChart({ month, data }) {
  return (
    <section className="card chart-card" aria-labelledby="monthly-chart-title">
      <h2 id="monthly-chart-title" className="card-title">
        Daily average — {formatMonthTitle(month)}
      </h2>

      {!data || data.length === 0 ? (
        <p className="empty-state">No readings for this month yet.</p>
      ) : (
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tickFormatter={formatDayTick}
                tick={{ fontSize: 13, fill: '#475569' }}
              />
              <YAxis
                unit=" mg/dl"
                width={80}
                tick={{ fontSize: 13, fill: '#475569' }}
              />
              <Tooltip
                formatter={(val) => [`${val} mg/dl`, 'Daily average']}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Line
                type="monotone"
                dataKey="average"
                stroke="#0f766e"
                strokeWidth={3}
                dot={{ r: 4, fill: '#0f766e' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
