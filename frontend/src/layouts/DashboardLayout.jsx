import React from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Ticket,
  LayoutDashboard,
  Calendar,
  PlusCircle,
  Users,
  BarChart3,
  LogOut,
  User,
  Settings,
  Bookmark,
  ShieldCheck,
  Layers,
  FileCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Build role-specific sidebar navigation links
  const renderSidebarLinks = () => {
    if (user?.role === 'admin') {
      return (
        <>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '8px 16px' }}>
            Administration
          </div>
          <NavLink to="/dashboard/admin" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            <span>Platform Overview</span>
          </NavLink>
          <NavLink to="/dashboard/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Users size={18} />
            <span>User Management</span>
          </NavLink>
          <NavLink to="/dashboard/admin/events" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Calendar size={18} />
            <span>Event Management</span>
          </NavLink>
          <NavLink to="/dashboard/admin/bookings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Bookmark size={18} />
            <span>All Bookings</span>
          </NavLink>
          <NavLink to="/dashboard/admin/analytics" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <BarChart3 size={18} />
            <span>Platform Analytics</span>
          </NavLink>
          <NavLink to="/dashboard/admin/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Settings size={18} />
            <span>System Settings</span>
          </NavLink>
        </>
      );
    }

    if (user?.role === 'organiser') {
      return (
        <>
          <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '8px 16px' }}>
            Event Management
          </div>
          <NavLink to="/dashboard/organiser" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            <span>Organiser Overview</span>
          </NavLink>
          <NavLink to="/dashboard/organiser/events" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Layers size={18} />
            <span>My Events</span>
          </NavLink>
          <NavLink to="/dashboard/organiser/create-event" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <PlusCircle size={18} />
            <span>Create Event</span>
          </NavLink>
          <NavLink to="/dashboard/organiser/bookings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <FileCheck size={18} />
            <span>Attendee Bookings</span>
          </NavLink>
          <NavLink to="/dashboard/organiser/analytics" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <BarChart3 size={18} />
            <span>Revenue Analytics</span>
          </NavLink>
          <NavLink to="/dashboard/organiser/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <User size={18} />
            <span>Organiser Profile</span>
          </NavLink>
        </>
      );
    }

    // Default Attendee Navigation
    return (
      <>
        <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '8px 16px' }}>
          My Account
        </div>
        <NavLink to="/dashboard/attendee" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          <span>Dashboard Overview</span>
        </NavLink>
        <NavLink to="/events" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Calendar size={18} />
          <span>Explore Events</span>
        </NavLink>
        <NavLink to="/dashboard/attendee/bookings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Bookmark size={18} />
          <span>My Bookings</span>
        </NavLink>
        <NavLink to="/dashboard/attendee/tickets" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Ticket size={18} />
          <span>Digital Tickets</span>
        </NavLink>
        <NavLink to="/dashboard/attendee/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <User size={18} />
          <span>Profile & Settings</span>
        </NavLink>
      </>
    );
  };

  return (
    <div className="app-container" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-main)' }}>
      {/* Top Bar */}
      <header
        style={{
          height: '72px',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 28px',
          position: 'sticky',
          top: 0,
          zIndex: 90
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--highlight) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Ticket size={20} color="#FFFFFF" />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: '800', fontFamily: 'var(--font-heading)' }}>
              Event<span style={{ color: 'var(--highlight)' }}>Pass</span>
            </span>
          </Link>
          <span style={{ color: 'var(--border-color)' }}>|</span>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
            {user?.role} Portal
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link to="/events" className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
            <Calendar size={14} />
            <span>Browse Events</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '12px', borderLeft: '1px solid var(--border-color)' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: '600', color: 'var(--text-primary)' }}>{user?.name}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
            </div>
            <button
              onClick={handleLogout}
              className="btn btn-secondary btn-sm"
              title="Sign Out"
              style={{ padding: '8px', color: 'var(--error)' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body: Sidebar + Dynamic Content */}
      <div className="dashboard-container">
        <aside className="dashboard-sidebar">
          {renderSidebarLinks()}
          <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
            <button
              onClick={handleLogout}
              className="btn btn-danger btn-sm"
              style={{ width: '100%', justifyContent: 'flex-start' }}
            >
              <LogOut size={16} />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
