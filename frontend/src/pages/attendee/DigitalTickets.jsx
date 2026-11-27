import React, { useState, useEffect } from 'react';
import { Ticket, Calendar, Clock, MapPin, Printer, ShieldCheck, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const DigitalTickets = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.getMyBookings();
        if (res.success && res.bookings) {
          // Only show confirmed bookings as valid digital passes
          setBookings(res.bookings.filter((b) => b.bookingStatus === 'confirmed'));
        }
      } catch (err) {
        showToast('Failed to load digital tickets', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Digital Event Tickets</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Official digital passes ready for venue admission and barcode scanner check-in
          </p>
        </div>

        {bookings.length > 0 && (
          <button onClick={handlePrint} className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
            <Printer size={16} />
            <span>Print All Passes</span>
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '28px' }}>
          {[1, 2].map((n) => (
            <div key={n} className="skeleton" style={{ height: '340px', borderRadius: 'var(--radius-xl)' }} />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <Ticket className="empty-state-icon" />
          <h3 className="empty-state-title">No Active Digital Tickets</h3>
          <p className="empty-state-desc">You do not currently have any confirmed event passes to display.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '28px' }}>
          {bookings.map((booking) => {
            const eventDate = booking.event?.date ? new Date(booking.event.date) : new Date();

            return (
              <div
                key={booking._id}
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid rgba(139, 92, 246, 0.35)',
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-md)',
                  position: 'relative'
                }}
              >
                {/* Boarding Pass Top Header */}
                <div
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    padding: '20px 24px',
                    borderBottom: '1px dashed rgba(255, 255, 255, 0.15)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--highlight) 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Ticket size={16} color="#FFF" />
                    </div>
                    <span style={{ fontWeight: '800', fontFamily: 'var(--font-heading)', fontSize: '1.1rem' }}>
                      Event<span style={{ color: 'var(--highlight)' }}>Pass</span>
                    </span>
                  </div>

                  <span className="badge badge-success">
                    <CheckCircle size={12} />
                    <span>Verified Admission</span>
                  </span>
                </div>

                {/* Ticket Details Body */}
                <div style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '14px', color: '#FFF' }}>
                    {booking.event?.title}
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px', fontSize: '0.88rem' }}>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Attendee</div>
                      <div style={{ fontWeight: '600', color: '#FFF' }}>{user?.name}</div>
                    </div>

                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Category / Tier</div>
                      <div style={{ fontWeight: '600', color: 'var(--accent-secondary)' }}>{booking.ticketCategoryName}</div>
                    </div>

                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Date & Time</div>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        {eventDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })} • {booking.event?.startTime}
                      </div>
                    </div>

                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Quantity</div>
                      <div style={{ color: 'var(--text-secondary)' }}>{booking.numberOfTickets} Seat(s) Reserved</div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px', fontSize: '0.88rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Venue Location</div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      📍 {booking.event?.venue}, {booking.event?.location}
                    </div>
                  </div>

                  {/* Barcode & Booking Code Section */}
                  <div
                    style={{
                      backgroundColor: 'var(--bg-main)',
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      textAlign: 'center',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    {/* Simulated SVG Barcode */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '3px', height: '36px', marginBottom: '8px' }}>
                      {[4, 2, 5, 1, 3, 6, 2, 4, 3, 5, 2, 6, 1, 4, 2, 5, 3, 6, 2, 4, 1, 5, 3, 2, 4, 6].map((w, i) => (
                        <div
                          key={i}
                          style={{
                            width: `${w}px`,
                            backgroundColor: i % 2 === 0 ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)',
                            height: '100%',
                            borderRadius: '1px'
                          }}
                        />
                      ))}
                    </div>

                    <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--highlight)', letterSpacing: '0.15em', fontFamily: 'monospace' }}>
                      {booking.bookingCode}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Scan barcode at venue entry gate • Non-transferable
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DigitalTickets;
