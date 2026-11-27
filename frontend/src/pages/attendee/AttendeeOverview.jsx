import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, CheckCircle, XCircle, Clock, ArrowRight, MapPin } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const AttendeeOverview = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.getMyBookings();
        if (res.success && res.bookings) {
          setBookings(res.bookings);
        }
      } catch (err) {
        console.warn('Failed to fetch attendee bookings:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter((b) => b.bookingStatus === 'confirmed');
  const cancelledBookings = bookings.filter((b) => b.bookingStatus === 'cancelled');

  const upcomingBookings = confirmedBookings.filter(
    (b) => new Date(b.event?.date) >= new Date()
  );
  const completedBookings = confirmedBookings.filter(
    (b) => new Date(b.event?.date) < new Date()
  );

  const nextBooking = upcomingBookings[0] || null;

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
          Welcome back, <span className="gradient-accent-text">{user?.name}</span>!
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
          Manage your verified event reservations, download digital passes, or explore upcoming festivals.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '36px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Bookings</span>
            <Ticket size={20} color="var(--accent-secondary)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#FFF', fontFamily: 'var(--font-heading)' }}>
            {totalBookings}
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Upcoming Events</span>
            <Clock size={20} color="var(--highlight)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--highlight)', fontFamily: 'var(--font-heading)' }}>
            {upcomingBookings.length}
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Completed Events</span>
            <CheckCircle size={20} color="var(--success)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--success)', fontFamily: 'var(--font-heading)' }}>
            {completedBookings.length}
          </div>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Cancelled Bookings</span>
            <XCircle size={20} color="var(--error)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--error)', fontFamily: 'var(--font-heading)' }}>
            {cancelledBookings.length}
          </div>
        </div>
      </div>

      {/* Next Upcoming Event Highlight */}
      {nextBooking && (
        <div
          className="card"
          style={{
            padding: '28px',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            marginBottom: '36px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--highlight)', fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>
            <Calendar size={14} />
            <span>Next Upcoming Experience</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', color: '#FFF' }}>{nextBooking.event?.title}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--text-secondary)', fontSize: '0.9rem', flexWrap: 'wrap' }}>
                <span>📅 {new Date(nextBooking.event?.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} at {nextBooking.event?.startTime}</span>
                <span>📍 {nextBooking.event?.venue}, {nextBooking.event?.location}</span>
                <span>🎟️ Pass: <strong>{nextBooking.ticketCategoryName}</strong> ({nextBooking.numberOfTickets} seats)</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/dashboard/attendee/tickets" className="btn btn-primary btn-sm">
                View Digital Ticket
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Recent Bookings Table */}
      <div className="card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1.25rem' }}>Recent Bookings</h3>
          <Link to="/dashboard/attendee/bookings" className="btn btn-secondary btn-sm">
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton" style={{ height: '56px', width: '100%' }} />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <Ticket className="empty-state-icon" />
            <h4 className="empty-state-title">No Bookings Yet</h4>
            <p className="empty-state-desc">You haven't reserved tickets for any events yet. Explore our calendar now!</p>
            <Link to="/events" className="btn btn-primary">
              Explore Live Events
            </Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Booking Code</th>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Tickets</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 5).map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <strong style={{ color: 'var(--highlight)', fontFamily: 'monospace' }}>
                        {booking.bookingCode}
                      </strong>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#FFF' }}>{booking.event?.title || 'Event Record'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.event?.location}</div>
                    </td>
                    <td>{booking.ticketCategoryName}</td>
                    <td>{booking.numberOfTickets} seat(s)</td>
                    <td>₹{booking.totalAmount?.toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge ${booking.bookingStatus === 'confirmed' ? 'badge-success' : 'badge-error'}`}>
                        {booking.bookingStatus}
                      </span>
                    </td>
                    <td>
                      <Link to="/dashboard/attendee/tickets" className="btn btn-secondary btn-sm" style={{ padding: '4px 10px', fontSize: '0.8rem' }}>
                        View Ticket
                      </Link>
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

export default AttendeeOverview;
