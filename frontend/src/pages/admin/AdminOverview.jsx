import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  Bookmark,
  TrendingUp,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import api from '../../services/api';

const AdminOverview = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.getAdminStats();
        if (res.success && res.analytics) {
          setAnalytics(res.analytics);
        }
      } catch (err) {
        console.warn('Failed to load admin stats:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <div className="badge badge-primary" style={{ marginBottom: '8px' }}>
          Platform Administrator Dashboard
        </div>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>System Overview & Control Center</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
          Platform-wide metrics, user directory controls, global event oversight, and MongoDB aggregation data
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '36px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Registered Users</span>
            <Users size={20} color="var(--accent-secondary)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalUsers ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {analytics?.totalOrganisers ?? 0} Organisers • {analytics?.totalAttendees ?? 0} Attendees
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Events Listed</span>
            <Calendar size={20} color="var(--highlight)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--highlight)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalEvents ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Published: {analytics?.eventsByStatus?.published ?? 0} • Draft: {analytics?.eventsByStatus?.draft ?? 0}
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Bookings</span>
            <Bookmark size={20} color="var(--success)" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--success)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalBookings ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {analytics?.totalTicketsSold ?? 0} Total Tickets Reserved
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Platform Gross Revenue</span>
            <TrendingUp size={20} color="#F59E0B" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#F59E0B', fontFamily: 'var(--font-heading)' }}>
            ₹{(analytics?.platformRevenue ?? 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Excludes cancelled bookings
          </div>
        </div>
      </div>

      {/* Recent Bookings & Events Streams */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '28px' }}>
        {/* Recent Bookings */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.2rem' }}>Recent Platform Bookings</h3>
            <Link to="/dashboard/admin/bookings" className="btn btn-secondary btn-sm">
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="skeleton" style={{ height: '200px' }} />
          ) : !analytics?.recentBookings || analytics.recentBookings.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No bookings recorded yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {analytics.recentBookings.map((b) => (
                <div
                  key={b._id}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '600', color: '#FFF' }}>{b.attendee?.name || 'Attendee'}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {b.event?.title} • <span style={{ color: 'var(--highlight)', fontFamily: 'monospace' }}>{b.bookingCode}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '700', color: '#FFF' }}>₹{b.totalAmount.toLocaleString('en-IN')}</div>
                    <span className={`badge ${b.bookingStatus === 'confirmed' ? 'badge-success' : 'badge-error'}`} style={{ fontSize: '0.7rem' }}>
                      {b.bookingStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Events */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.2rem' }}>Recent Platform Events</h3>
            <Link to="/dashboard/admin/events" className="btn btn-secondary btn-sm">
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="skeleton" style={{ height: '200px' }} />
          ) : !analytics?.recentEvents || analytics.recentEvents.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No events listed yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {analytics.recentEvents.map((ev) => (
                <div
                  key={ev._id}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '600', color: '#FFF' }}>{ev.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {ev.location} • By {ev.organiser?.name || 'Organiser'}
                    </div>
                  </div>
                  <span className={`badge ${ev.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                    {ev.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
