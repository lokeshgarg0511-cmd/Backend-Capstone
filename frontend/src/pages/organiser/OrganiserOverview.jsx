import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Ticket,
  TrendingUp,
  DollarSign,
  PlusCircle,
  Calendar,
  Users,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const OrganiserOverview = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.getOrganiserStats();
        if (res.success && res.analytics) {
          setAnalytics(res.analytics);
        }
      } catch (err) {
        console.warn('Failed to load organiser analytics:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div>
      {/* Top Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>
            Organiser Studio: <span className="gradient-accent-text">{user?.name}</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Real-time event performance, ticket inventory metrics, and revenue analytics
          </p>
        </div>

        <Link to="/dashboard/organiser/create-event" className="btn btn-primary" style={{ gap: '8px' }}>
          <PlusCircle size={18} />
          <span>Create New Event</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '36px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Events Created</span>
            <Layers size={20} color="var(--accent-secondary)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalEvents ?? 0}
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Tickets Sold</span>
            <Ticket size={20} color="var(--highlight)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--highlight)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalTicketsSold ?? 0}
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Available Capacity</span>
            <Users size={20} color="var(--success)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--success)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalAvailableSeats ?? 0}
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Revenue</span>
            <TrendingUp size={20} color="#F59E0B" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#F59E0B', fontFamily: 'var(--font-heading)' }}>
            ₹{(analytics?.totalRevenue ?? 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Events Breakdown Table */}
      <div className="card" style={{ padding: '28px', marginBottom: '36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.25rem' }}>Your Events Performance</h3>
          <Link to="/dashboard/organiser/events" className="btn btn-secondary btn-sm">
            <span>Manage All Events</span>
            <ChevronRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton" style={{ height: '56px', width: '100%' }} />
            ))}
          </div>
        ) : !analytics?.events || analytics.events.length === 0 ? (
          <div className="empty-state">
            <Layers className="empty-state-icon" />
            <h4 className="empty-state-title">No Events Created Yet</h4>
            <p className="empty-state-desc">You have not published any events on EventPass yet. Create your first event today!</p>
            <Link to="/dashboard/organiser/create-event" className="btn btn-primary">
              Create an Event
            </Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Event Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Date</th>
                  <th>Tickets Sold</th>
                  <th>Available</th>
                  <th>Revenue</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {analytics.events.map((ev) => (
                  <tr key={ev.eventId}>
                    <td>
                      <Link to={`/events/${ev.eventId}`} style={{ fontWeight: '600', color: '#FFF' }} className="hover-link">
                        {ev.title}
                      </Link>
                    </td>
                    <td>{ev.category}</td>
                    <td>{ev.location}</td>
                    <td>{new Date(ev.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td>
                      <strong style={{ color: 'var(--highlight)' }}>{ev.ticketsSold}</strong>
                    </td>
                    <td>{ev.availableSeats}</td>
                    <td>₹{ev.revenue.toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge ${ev.status === 'published' ? 'badge-success' : ev.status === 'cancelled' ? 'badge-error' : 'badge-warning'}`}>
                        {ev.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganiserOverview;
