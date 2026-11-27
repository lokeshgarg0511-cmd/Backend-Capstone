import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const MyBookings = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'confirmed', 'cancelled'
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmModalBooking, setConfirmModalBooking] = useState(null);

  const fetchBookings = async () => {
    try {
      const res = await api.getMyBookings();
      if (res.success && res.bookings) {
        setBookings(res.bookings);
      }
    } catch (err) {
      showToast('Failed to load your bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async () => {
    if (!confirmModalBooking) return;
    setCancellingId(confirmModalBooking._id);

    try {
      const res = await api.cancelBooking(confirmModalBooking._id);
      if (res.success) {
        showToast('Booking cancelled successfully. Ticket seats restored in inventory.', 'success');
        setConfirmModalBooking(null);
        fetchBookings();
      }
    } catch (err) {
      showToast(err.message || 'Failed to cancel booking', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'confirmed') return b.bookingStatus === 'confirmed';
    if (filter === 'cancelled') return b.bookingStatus === 'cancelled';
    return true;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>My Bookings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            View your event reservations, digital tickets, and cancellation management
          </p>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', backgroundColor: 'var(--bg-secondary)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
          <button
            onClick={() => setFilter('all')}
            className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          >
            All ({bookings.length})
          </button>
          <button
            onClick={() => setFilter('confirmed')}
            className={`btn btn-sm ${filter === 'confirmed' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Confirmed ({bookings.filter((b) => b.bookingStatus === 'confirmed').length})
          </button>
          <button
            onClick={() => setFilter('cancelled')}
            className={`btn btn-sm ${filter === 'cancelled' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Cancelled ({bookings.filter((b) => b.bookingStatus === 'cancelled').length})
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {[1, 2, 3].map((n) => (
            <div key={n} className="card" style={{ height: '220px' }}>
              <div className="skeleton" style={{ height: '30px', width: '40%', marginBottom: '16px' }} />
              <div className="skeleton" style={{ height: '20px', width: '80%', marginBottom: '10px' }} />
              <div className="skeleton" style={{ height: '20px', width: '60%' }} />
            </div>
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="empty-state">
          <Ticket className="empty-state-icon" />
          <h3 className="empty-state-title">No Bookings Matching Criteria</h3>
          <p className="empty-state-desc">You do not have any bookings matching the selected filter.</p>
          <Link to="/events" className="btn btn-primary">
            Explore All Events
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {filteredBookings.map((booking) => {
            const isConfirmed = booking.bookingStatus === 'confirmed';
            const eventDate = booking.event?.date ? new Date(booking.event.date) : null;
            const isPast = eventDate && eventDate < new Date();

            return (
              <div key={booking._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Booking Code</span>
                    <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--highlight)', fontFamily: 'monospace' }}>
                      {booking.bookingCode}
                    </div>
                  </div>
                  <span className={`badge ${isConfirmed ? 'badge-success' : 'badge-error'}`}>
                    {booking.bookingStatus}
                  </span>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '6px', color: '#FFF' }}>
                    {booking.event?.title || 'Event Record'}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '4px' }}>
                    <Calendar size={14} color="var(--accent-secondary)" />
                    <span>
                      {eventDate ? eventDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date TBD'}{' '}
                      at {booking.event?.startTime || 'TBD'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    <MapPin size={14} color="var(--highlight)" />
                    <span>{booking.event?.venue}, {booking.event?.location}</span>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.88rem',
                    color: 'var(--text-secondary)'
                  }}
                >
                  <div>
                    <span>Tier: </span>
                    <strong style={{ color: '#FFF' }}>{booking.ticketCategoryName}</strong> ({booking.numberOfTickets} seats)
                  </div>
                  <div>
                    <strong style={{ color: 'var(--highlight)', fontSize: '1rem' }}>
                      ₹{booking.totalAmount?.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>

                {/* Card Actions */}
                <div style={{ marginTop: 'auto', display: 'flex', gap: '10px', paddingTop: '10px' }}>
                  <Link to="/dashboard/attendee/tickets" className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                    Digital Ticket
                  </Link>

                  {isConfirmed && !isPast && (
                    <button
                      onClick={() => setConfirmModalBooking(booking)}
                      className="btn btn-danger btn-sm"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Confirmation Dialog */}
      {confirmModalBooking && (
        <div className="modal-overlay" onClick={() => setConfirmModalBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <AlertTriangle size={48} color="var(--error)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>Confirm Booking Cancellation</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Are you sure you want to cancel booking <strong style={{ color: 'var(--highlight)' }}>{confirmModalBooking.bookingCode}</strong>?
              </p>
            </div>

            <div
              style={{
                backgroundColor: 'var(--bg-secondary)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '24px',
                fontSize: '0.88rem',
                color: 'var(--text-secondary)'
              }}
            >
              <div>Event: <strong style={{ color: '#FFF' }}>{confirmModalBooking.event?.title}</strong></div>
              <div style={{ marginTop: '6px' }}>Tickets: {confirmModalBooking.numberOfTickets} seat(s) ({confirmModalBooking.ticketCategoryName})</div>
              <div style={{ marginTop: '8px', color: 'var(--highlight)', fontSize: '0.82rem' }}>
                * Upon cancellation, your {confirmModalBooking.numberOfTickets} seat(s) will be restored immediately to the event's live available capacity in MongoDB.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setConfirmModalBooking(null)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
                disabled={!!cancellingId}
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                className="btn btn-danger"
                style={{ flex: 1 }}
                disabled={!!cancellingId}
              >
                {cancellingId ? 'Restoring Seats...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
