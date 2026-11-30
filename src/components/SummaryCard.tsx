import type { LucideIcon } from 'lucide-react';
export default function SummaryCard({ label, value, note, icon: Icon, tone }: { label: string; value: string; note: string; icon: LucideIcon; tone: string }) {
  return <article className="summary-card"><div className={`summary-icon ${tone}`}><Icon size={19}/></div><div className="summary-label">{label}</div><div className="summary-value">{value}</div><div className="summary-note">{note}</div></article>;
}
