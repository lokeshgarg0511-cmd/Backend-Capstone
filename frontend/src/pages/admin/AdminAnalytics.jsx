import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Calendar, DollarSign, PieChart } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminAnalytics = () => {
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.getAdminStats();
        if (res.success && res.analytics) {
          setAnalytics(res.analytics);
        }
      } catch (err) {
        showToast('Failed to load platform analytics', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="skeleton" style={{ height: '400px' }} />;
  }

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Platform-Wide Analytics</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Real-time aggregation pipeline calculations across users, events, and confirmed bookings
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '36px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Platform Gross Revenue</div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#F59E0B', fontFamily: 'var(--font-heading)' }}>
            ₹{(analytics?.platformRevenue ?? 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Total confirmed sales</div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Total Reserved Tickets</div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--highlight)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalTicketsSold ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Across all events</div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Confirmed Bookings</div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--success)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalConfirmedBookings ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Active bookings</div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Cancelled Bookings</div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--error)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalCancelledBookings ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Seats restored to pool</div>
        </div>
      </div>

      {/* Distribution Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
        <div className="card" style={{ padding: '32px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>User Role Distribution</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <span>Attendees</span>
              <strong style={{ color: 'var(--highlight)' }}>{analytics?.totalAttendees ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <span>Organisers</span>
              <strong style={{ color: 'var(--accent-secondary)' }}>{analytics?.totalOrganisers ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <span>System Administrators</span>
              <strong style={{ color: 'var(--success)' }}>1</strong>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '32px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Event Status Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <span>Published Events</span>
              <strong style={{ color: 'var(--success)' }}>{analytics?.eventsByStatus?.published ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <span>Draft Events</span>
              <strong style={{ color: 'var(--warning)' }}>{analytics?.eventsByStatus?.draft ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <span>Cancelled / Archived</span>
              <strong style={{ color: 'var(--error)' }}>{analytics?.eventsByStatus?.cancelled ?? 0}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
