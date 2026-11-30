
import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  ClipboardList,
  RefreshCw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import type { Order } from '../types/order';
import { api } from '../services/api';
import {
  deriveStatus,
  isOverdue,
  piecesAtSubcontractor,
} from '../utils/reconciliation';

import SummaryCard from '../components/SummaryCard';
import OrdersTable from '../components/OrdersTable';
import { Empty, ErrorState, Loading } from '../components/StateView';

const chartColors = [
  '#3B82F6',
  '#8B5CF6',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#64748B',
];

const statusOrder = [
  'Partially Returned',
  'In Process',
  'Partially Dispatched',
  'Open',
  'Closed',
];

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to load orders.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Summary calculations
  const open = orders.filter(
    order => deriveStatus(order) !== 'Closed'
  ).length;

  const overdue = orders.filter(order => isOverdue(order)).length;

  const atVendor = orders.reduce(
    (total, order) => total + piecesAtSubcontractor(order),
    0
  );

  // Subcontractor summary
  const vendors = Object.values(
    orders.reduce<
      Record<
        string,
        {
          name: string;
          sent: number;
          returned: number;
          balance: number;
        }
      >
    >((acc, order) => {
      const name = order.subcontractor;

      const vendor = acc[name] ??= {
        name,
        sent: 0,
        returned: 0,
        balance: 0,
      };

      const returned =
        order.acceptedQty +
        order.rejectedQty +
        order.reworkQty +
        order.scrapQty;

      vendor.sent += order.dispatchedQty;
      vendor.returned += returned;
      vendor.balance += piecesAtSubcontractor(order);

      return acc;
    }, {})
  ).sort((a, b) => b.balance - a.balance);

  // Calculate status distribution from order quantities
  const statusCounts = statusOrder
    .map(status => ({
      status,
      count: orders.filter(
        order => deriveStatus(order) === status
      ).length,
    }))
    .filter(item => item.count > 0);

  const totalOrders = orders.length;

  // Donut chart gradient
  let currentPercent = 0;

  const statusGradient = statusCounts
    .map((item, index) => {
      const start = currentPercent;
      const end =
        start + (item.count / totalOrders) * 100;

      currentPercent = end;

      return `${chartColors[index % chartColors.length]} ${start}% ${end}%`;
    })
    .join(', ');

  // Vendor chart scaling
  const maxBalance = Math.max(
    ...vendors.map(vendor => vendor.balance),
    1
  );

  // Generate vendor initials
  const getInitials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join('');

  return (
    <div className="page-content">
      {/* Page heading */}
      <div className="page-title-row">
        <div>
          <div className="eyebrow">
            OPERATIONS / OUTSOURCING
          </div>

          <h1>Job Work Dashboard</h1>

          <p>
            Monitor components sent to subcontractors and
            reconcile every return.
          </p>
        </div>

        <button
          className="btn btn-secondary refresh-btn"
          onClick={() => void load()}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Loading, error and empty states */}
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState
          onRetry={() => void load()}
          message={error}
        />
      ) : orders.length === 0 ? (
        <Empty message="No job work orders yet." />
      ) : (
        <>
          {/* Summary cards */}
          <div className="summary-grid">
            <SummaryCard
              label="Open orders"
              value={String(open).padStart(2, '0')}
              note="Orders still in progress"
              icon={ClipboardList}
              tone="blue"
            />

            <SummaryCard
              label="Overdue orders"
              value={String(overdue).padStart(2, '0')}
              note="Past expected return date"
              icon={AlertTriangle}
              tone="orange"
            />

            <SummaryCard
              label="Pieces with vendors"
              value={atVendor.toLocaleString('en-IN')}
              note="Awaiting reconciliation"
              icon={Boxes}
              tone="violet"
            />
          </div>

          {/* Charts */}
          <div className="dashboard-charts">
            {/* Order status distribution */}
            <section className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h2>Order status distribution</h2>
                  <p>
                    Current status of all job work orders
                  </p>
                </div>

                <span className="count-pill">
                  {totalOrders} orders
                </span>
              </div>

              <div className="donut-layout">
                <div
                  className="status-donut"
                  style={{
                    background: `conic-gradient(${statusGradient})`,
                  }}
                  role="img"
                  aria-label={`Status distribution across ${totalOrders} orders`}
                >
                  <div className="donut-center">
                    <strong>{totalOrders}</strong>
                    <span>Total orders</span>
                  </div>
                </div>

                <div className="chart-legend">
                  {statusCounts.map((item, index) => (
                    <div
                      className="legend-item"
                      key={item.status}
                    >
                      <span
                        className="legend-dot"
                        style={{
                          background:
                            chartColors[
                              index % chartColors.length
                            ],
                        }}
                      />

                      <span>{item.status}</span>
                      <strong>{item.count}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Vendor-wise pending quantity */}
            <section className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h2>Vendor-wise pending quantity</h2>
                  <p>
                    Pieces awaiting reconciliation at each vendor
                  </p>
                </div>
              </div>

              <div className="vendor-chart">
                {vendors.map((vendor, index) => (
                  <div
                    className="vendor-chart-row"
                    key={vendor.name}
                  >
                    <div className="vendor-chart-label">
                      <span>{vendor.name}</span>

                      <strong>
                        {vendor.balance.toLocaleString('en-IN')}
                      </strong>
                    </div>

                    <div className="vendor-chart-track">
                      <div
                        className="vendor-chart-bar"
                        style={{
                          width: `${
                            (vendor.balance / maxBalance) * 100
                          }%`,
                          background:
                            chartColors[
                              index % chartColors.length
                            ],
                        }}
                      />
                    </div>
                  </div>
                ))}

                {vendors.length === 0 && (
                  <p>No subcontractor data available.</p>
                )}
              </div>
            </section>
          </div>

          {/* Job work orders table */}
          <OrdersTable
            orders={orders}
            onOpen={id => navigate(`/orders/${id}`)}
          />

          {/* Subcontractor summary */}
          <section className="panel vendor-panel">
            <div className="panel-heading">
              <div>
                <h2>Subcontractor summary</h2>
                <p>
                  Quantity movement by external partner
                </p>
              </div>

              <span className="count-pill">
                {vendors.length} partners
              </span>
            </div>

            <div className="vendor-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>SUBCONTRACTOR</th>
                    <th>PIECES SENT</th>
                    <th>PIECES RETURNED</th>
                    <th>BALANCE AT VENDOR</th>
                    <th>FULFILMENT</th>
                  </tr>
                </thead>

                <tbody>
                  {vendors.map(vendor => (
                    <tr key={vendor.name}>
                      <td>
                        <div className="vendor-name">
                          <span className="vendor-avatar">
                            {getInitials(vendor.name)}
                          </span>

                          <strong>{vendor.name}</strong>
                        </div>
                      </td>

                      <td>
                        {vendor.sent.toLocaleString('en-IN')}
                      </td>

                      <td>
                        {vendor.returned.toLocaleString('en-IN')}
                      </td>

                      <td>
                        <strong>
                          {vendor.balance.toLocaleString('en-IN')}
                        </strong>
                      </td>

                      <td>
                        <div className="mini-progress">
                          <span
                            style={{
                              width: `${
                                vendor.sent
                                  ? Math.min(
                                      100,
                                      (vendor.returned /
                                        vendor.sent) *
                                        100
                                    )
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <div className="page-footnote">
        <span>
          <span className="live-dot" />
          Mock API connected
        </span>

        <span>Dashboard data loaded from API</span>
      </div>
    </div>
  );
}
