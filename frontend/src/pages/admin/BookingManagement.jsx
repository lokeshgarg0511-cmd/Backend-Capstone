import React, { useState, useEffect } from 'react';
import { Bookmark, Search, Ticket, Calendar } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const BookingManagement = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.getAllBookings({
        status: statusFilter || undefined,
        limit: 50
      });
      if (res.success && res.bookings) {
        setBookings(res.bookings);
        setTotal(res.total || res.bookings.length);
      }
    } catch (err) {
      showToast('Failed to load global bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Global Bookings Directory</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Master ledger of all attendee ticket reservations across the platform
          </p>
        </div>

        {/* Status Filters */}
        <div style={{ display: 'flex', gap: '8px', backgroundColor: 'var(--bg-secondary)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
          <button
            onClick={() => setStatusFilter('')}
            className={`btn btn-sm ${statusFilter === '' ? 'btn-primary' : 'btn-secondary'}`}
          >
            All Bookings
          </button>
          <button
            onClick={() => setStatusFilter('confirmed')}
            className={`btn btn-sm ${statusFilter === 'confirmed' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Confirmed
          </button>
          <button
            onClick={() => setStatusFilter('cancelled')}
            className={`btn btn-sm ${statusFilter === 'cancelled' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Cancelled
          </button>
        </div>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: '300px' }} />
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <Bookmark className="empty-state-icon" />
          <h3 className="empty-state-title">No Bookings Recorded</h3>
          <p className="empty-state-desc">No attendee reservations match your filter.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Booking Code</th>
                <th>Attendee</th>
                <th>Event</th>
                <th>Tier</th>
                <th>Seats</th>
                <th>Total (₹)</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>
                    <strong style={{ color: 'var(--highlight)', fontFamily: 'monospace' }}>
                      {b.bookingCode}
                    </strong>
                  </td>
                  <td>
                    <div style={{ fontWeight: '600', color: '#FFF' }}>{b.attendee?.name || 'Attendee'}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.attendee?.email}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: '600', color: '#FFF' }}>{b.event?.title || 'Event Record'}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.event?.location}</div>
                  </td>
                  <td>{b.ticketCategoryName}</td>
                  <td>{b.numberOfTickets}</td>
                  <td>
                    <strong>₹{b.totalAmount.toLocaleString('en-IN')}</strong>
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {new Date(b.bookingDate || b.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td>
                    <span className={`badge ${b.bookingStatus === 'confirmed' ? 'badge-success' : 'badge-error'}`}>
                      {b.bookingStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BookingManagement;
