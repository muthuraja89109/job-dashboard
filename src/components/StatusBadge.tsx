import type { OrderStatus } from '../types/order';
export default function StatusBadge({ status }: { status: OrderStatus }) {
  const cls: Record<OrderStatus, string> = { Open: 'status-open', 'Partially Dispatched': 'status-partial', 'In Process': 'status-process', 'Partially Returned': 'status-return', Closed: 'status-closed' };
  return <span className={`status ${cls[status]}`}><span className="status-dot" />{status}</span>;
}
