import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ticket, Menu, X, User, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/dashboard/admin';
    if (user.role === 'organiser') return '/dashboard/organiser';
    return '/dashboard/attendee';
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'rgba(11, 16, 32, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        transition: 'all 0.3s ease'
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--highlight) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)'
            }}
          >
            <Ticket size={22} color="#FFFFFF" />
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: '800', fontFamily: 'var(--font-heading)', letterSpacing: '-0.03em' }}>
            Event<span style={{ color: 'var(--highlight)' }}>Pass</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav style={{ display: 'none', alignItems: 'center', gap: '28px' }} className="desktop-nav">
          <NavLink
            to="/"
            style={({ isActive }) => ({
              color: isActive ? 'var(--highlight)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.92rem',
              transition: 'color 0.2s ease'
            })}
          >
            Home
          </NavLink>
          <NavLink
            to="/events"
            style={({ isActive }) => ({
              color: isActive ? 'var(--highlight)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.92rem',
              transition: 'color 0.2s ease'
            })}
          >
            Explore Events
          </NavLink>
          <NavLink
            to="/about"
            style={({ isActive }) => ({
              color: isActive ? 'var(--highlight)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.92rem',
              transition: 'color 0.2s ease'
            })}
          >
            About Us
          </NavLink>
          <NavLink
            to="/contact"
            style={({ isActive }) => ({
              color: isActive ? 'var(--highlight)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.92rem',
              transition: 'color 0.2s ease'
            })}
          >
            Contact
          </NavLink>
        </nav>

        {/* Right CTA / Auth Controls */}
        <div style={{ display: 'none', alignItems: 'center', gap: '14px' }} className="desktop-auth">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link to={getDashboardPath()} className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
                <LayoutDashboard size={16} color="var(--accent-secondary)" />
                <span>Dashboard</span>
                <span className="badge badge-primary" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>
                  {user.role}
                </span>
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Log out" style={{ padding: '8px' }}>
                <LogOut size={16} color="var(--error)" />
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'flex',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            padding: '6px'
          }}
          className="mobile-toggle"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border-color)',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            Home
          </Link>
          <Link to="/events" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            Explore Events
          </Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            About Us
          </Link>
          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            Contact
          </Link>
          <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '8px 0' }} />
          {isAuthenticated ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Signed in as <strong style={{ color: '#FFFFFF' }}>{user.name}</strong> ({user.role})
              </div>
              <Link to={getDashboardPath()} onClick={() => setMobileMenuOpen(false)} className="btn btn-primary">
                Open {user.role.toUpperCase()} Dashboard
              </Link>
              <button onClick={handleLogout} className="btn btn-danger">
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                Sign In
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary" style={{ flex: 1 }}>
                Register
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Style query to display desktop elements on wider screens */}
      <style>{`
        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .desktop-auth { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
