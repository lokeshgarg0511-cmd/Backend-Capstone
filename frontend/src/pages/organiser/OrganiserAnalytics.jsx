import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, DollarSign, Layers, PieChart } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const OrganiserAnalytics = () => {
  const { showToast } = useToast();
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
        showToast('Failed to load revenue analytics', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <div className="skeleton" style={{ height: '400px' }} />;
  }

  const categoryPerformance = analytics?.categoryPerformance || [];

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Revenue & Sales Analytics</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Real-time aggregation pipelines computing revenue across all your active events
        </p>
      </div>

      {/* Aggregate Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '36px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Total Gross Revenue</div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#F59E0B', fontFamily: 'var(--font-heading)' }}>
            ₹{(analytics?.totalRevenue ?? 0).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Across confirmed bookings</div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Tickets Sold</div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--highlight)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalTicketsSold ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Active reserved passes</div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Available Seats</div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--success)', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalAvailableSeats ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Inventory remaining</div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Total Seat Capacity</div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-heading)' }}>
            {analytics?.totalCapacity ?? 0}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Aggregate inventory</div>
        </div>
      </div>

      {/* Category Breakdown Table */}
      <div className="card" style={{ padding: '32px', marginBottom: '36px' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Category Performance Breakdown</h3>
        {categoryPerformance.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No category sales data available yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Events Hosted</th>
                  <th>Tickets Sold</th>
                  <th>Revenue Generated</th>
                </tr>
              </thead>
              <tbody>
                {categoryPerformance.map((cat) => (
                  <tr key={cat.category}>
                    <td>
                      <span className="badge badge-primary">{cat.category}</span>
                    </td>
                    <td>{cat.eventCount}</td>
                    <td>
                      <strong style={{ color: 'var(--highlight)' }}>{cat.ticketsSold}</strong>
                    </td>
                    <td>
                      <strong style={{ color: '#F59E0B' }}>₹{cat.revenue.toLocaleString('en-IN')}</strong>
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

export default OrganiserAnalytics;
