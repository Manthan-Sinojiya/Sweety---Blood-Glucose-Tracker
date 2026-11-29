// src/components/reports/ReportTabs.jsx
import Tabs from '../ui/Tabs';

const REPORT_TABS = [
  { id: 'daily', label: 'Daily' },
  { id: 'monthToDate', label: 'Month to date' },
  { id: 'previousMonth', label: 'Last month' },
];

export default function ReportTabs({ activeTab, onChange }) {
  return (
    <Tabs
      tabs={REPORT_TABS}
      activeId={activeTab}
      onChange={onChange}
      ariaLabel="Report period"
      className="no-print"
    />
  );
}
