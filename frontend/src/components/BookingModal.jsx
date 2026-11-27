import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, CheckCircle, Ticket, ShieldCheck, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const BookingModal = ({ event, onClose, onBookingSuccess }) => {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedCategoryId, setSelectedCategoryId] = useState(
    event?.ticketCategories?.find((c) => c.availableSeats > 0)?.categoryId || event?.ticketCategories?.[0]?.categoryId || ''
  );
  const [numberOfTickets, setNumberOfTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!event) return null;

  const selectedCategory = event.ticketCategories?.find((cat) => cat.categoryId === selectedCategoryId);
  const availableSeats = selectedCategory?.availableSeats || 0;
  const unitPrice = selectedCategory?.price || 0;
  const totalAmount = unitPrice * numberOfTickets;

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to reserve your tickets', 'info');
      navigate('/login', { state: { from: `/events/${event._id}` } });
      return;
    }

    if (!selectedCategory) {
      showToast('Please choose a ticket category', 'error');
      return;
    }

    if (numberOfTickets > availableSeats) {
      showToast(`Only ${availableSeats} seat(s) available for this tier`, 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.createBooking({
        eventId: event._id,
        ticketCategoryId: selectedCategoryId,
        numberOfTickets
      });

      if (res.success && res.booking) {
        setConfirmedBooking(res.booking);
        showToast(`Booking successful! Code: ${res.booking.bookingCode}`, 'success');
        if (onBookingSuccess) {
          onBookingSuccess(res.booking);
        }
      }
    } catch (err) {
      showToast(err.message || 'Booking reservation failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Ticket size={22} color="var(--accent-secondary)" />
            <h3 style={{ fontSize: '1.25rem' }}>
              {confirmedBooking ? 'Reservation Confirmed!' : 'Ticket Reservation'}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Confirmation Screen */}
        {confirmedBooking ? (
          <div>
            <div
              style={{
                textAlign: 'center',
                padding: '24px',
                background: 'rgba(34, 197, 94, 0.08)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '24px'
              }}
            >
              <CheckCircle size={48} color="var(--success)" style={{ margin: '0 auto 12px' }} />
              <h4 style={{ fontSize: '1.2rem', marginBottom: '4px', color: '#FFFFFF' }}>Seats Reserved Successfully!</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                Your booking is permanently recorded in the database.
              </p>

              <div
                style={{
                  margin: '20px auto 12px',
                  padding: '14px 20px',
                  backgroundColor: 'var(--bg-main)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px dashed var(--highlight)',
                  display: 'inline-block'
                }}
              >
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Unique Booking Code</div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--highlight)', letterSpacing: '0.1em' }}>
                  {confirmedBooking.bookingCode}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Event:</span>
                <span style={{ color: '#FFF', fontWeight: '600' }}>{event.title}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Category:</span>
                <span style={{ color: '#FFF' }}>{confirmedBooking.ticketCategoryName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Tickets:</span>
                <span style={{ color: '#FFF' }}>{confirmedBooking.numberOfTickets} seat(s)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Total Amount:</span>
                <span style={{ color: 'var(--highlight)', fontWeight: '700' }}>₹{confirmedBooking.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => {
                  onClose();
                  navigate('/dashboard/attendee/tickets');
                }}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                View Digital Ticket
              </button>
              <button
                onClick={() => {
                  onClose();
                  navigate('/dashboard/attendee/bookings');
                }}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                My Bookings
              </button>
            </div>
          </div>
        ) : (
          /* Selection & Reservation Form */
          <form onSubmit={handleBooking}>
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '1rem', color: '#FFFFFF', marginBottom: '4px' }}>{event.title}</h4>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                {event.venue}, {event.location}
              </div>
            </div>

            {/* Select Ticket Tier */}
            <div className="form-group">
              <label className="form-label">Select Ticket Tier</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {event.ticketCategories?.map((cat) => {
                  const isSelected = cat.categoryId === selectedCategoryId;
                  const isSoldOut = cat.availableSeats <= 0;

                  return (
                    <div
                      key={cat.categoryId}
                      onClick={() => !isSoldOut && setSelectedCategoryId(cat.categoryId)}
                      style={{
                        padding: '14px 16px',
                        borderRadius: 'var(--radius-md)',
                        border: isSelected ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                        backgroundColor: isSelected ? 'rgba(139, 92, 246, 0.12)' : 'var(--bg-secondary)',
                        cursor: isSoldOut ? 'not-allowed' : 'pointer',
                        opacity: isSoldOut ? 0.5 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: '600', color: isSelected ? '#FFFFFF' : 'var(--text-primary)' }}>
                          {cat.name}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: isSoldOut ? 'var(--error)' : 'var(--text-muted)' }}>
                          {isSoldOut ? 'Sold Out' : `${cat.availableSeats} of ${cat.totalCapacity} available`}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--highlight)' }}>
                          {cat.price === 0 ? 'FREE' : `₹${cat.price.toLocaleString('en-IN')}`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="form-group">
              <label className="form-label">Number of Tickets (Max 10)</label>
              <select
                className="form-select"
                value={numberOfTickets}
                onChange={(e) => setNumberOfTickets(Number(e.target.value))}
                disabled={availableSeats <= 0}
              >
                {Array.from({ length: Math.min(10, Math.max(1, availableSeats)) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'ticket' : 'tickets'}
                  </option>
                ))}
              </select>
            </div>

            {/* Summary Box */}
            <div
              style={{
                backgroundColor: 'var(--bg-main)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                marginBottom: '20px',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                <span>Unit Price</span>
                <span>₹{unitPrice.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                <span>Tickets Quantity</span>
                <span>× {numberOfTickets}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.1rem',
                  fontWeight: '700',
                  color: '#FFFFFF',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--border-color)'
                }}
              >
                <span>Total Amount</span>
                <span style={{ color: 'var(--highlight)' }}>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Transparency Note */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                backgroundColor: 'rgba(34, 211, 238, 0.08)',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '20px',
                fontSize: '0.8rem',
                color: 'var(--highlight)'
              }}
            >
              <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Reservation Notice:</strong> This reservation confirms your booking atomically in MongoDB and reserves your ticket seats immediately.
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px' }}
              disabled={loading || availableSeats <= 0}
            >
              {loading ? 'Confirming in Database...' : availableSeats <= 0 ? 'Tier Sold Out' : `Confirm Reservation (₹${totalAmount.toLocaleString('en-IN')})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookingModal;
