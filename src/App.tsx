
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import {
  Activity,
  Bell,
  ChevronDown,
  CircleHelp,
  Factory,
  LayoutDashboard,
  Settings,
  UserRound,
} from 'lucide-react';

import Dashboard from './pages/Dashboard';
import OrderDetails from './pages/OrderDetails';

export default function App() {
  const location = useLocation();

  const isDashboard =
    location.pathname === '/' || location.pathname === '/orders';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Factory size={21} />
          </div>
          <div>
            <strong>
              work<span>ledger</span>
            </strong>
            <small>OPERATIONS SUITE</small>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <Activity size={18} />
            Job work orders
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item muted" href="#help">
            <CircleHelp size={18} />
            Help & support
          </a>

          <a className="nav-item muted" href="#settings">
            <Settings size={18} />
            Settings
          </a>

          <div className="sidebar-profile">
            <div className="profile-avatar">AC</div>
            <div>
              <strong>Acme Components</strong>
              <small>Manufacturing team</small>
            </div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Operations <span>/</span>
            {isDashboard ? 'Dashboard' : 'Job work details'}
          </div>

          <div className="topbar-actions">
            <span className="environment-pill">
              <i /> Demo environment
            </span>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={18} />
              <i />
            </button>

            <div className="top-user">
              <div className="top-avatar">
                <UserRound size={16} />
              </div>
              <span>Admin</span>
              <ChevronDown size={14} />
            </div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/orders" element={<Dashboard />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  );
}
