// src/components/Skeleton.jsx
// Reusable shimmer skeleton primitives and layout-matched presets.

export default function Skeleton({ width = '100%', height = '1rem', radius = '8px', className = '' }) {
  return (
    <span
      className={`skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

export function StatCardSkeleton() {
  return (
    <div className="stat-card card" aria-hidden="true">
      <Skeleton width="60%" height="0.95rem" />
      <Skeleton width="55%" height="2.1rem" />
      <Skeleton width="42%" height="1.4rem" radius="999px" />
    </div>
  );
}

export function ListRowSkeleton({ count = 3 }) {
  return (
    <div className="skeleton-list" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="reading-item">
          <div className="reading-info" style={{ flex: 1 }}>
            <Skeleton width="45%" height="1rem" />
            <Skeleton width="35%" height="1.5rem" />
          </div>
          <div className="reading-actions">
            <Skeleton width="64px" height="44px" radius="12px" />
            <Skeleton width="76px" height="44px" radius="12px" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <section className="card chart-card" aria-hidden="true">
      <Skeleton width="45%" height="1.4rem" />
      <div style={{ marginTop: '1rem' }}>
        <Skeleton width="100%" height="260px" radius="12px" />
      </div>
    </section>
  );
}

export function ReportSkeleton() {
  return (
    <div className="report-card card" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <Skeleton width="35%" height="1.5rem" />
      <div style={{ marginTop: '0.5rem', marginBottom: '1.1rem' }}>
        <Skeleton width="45%" height="1rem" />
      </div>
      <div className="report-stats-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
    </div>
  );
}
