import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Tag,
  User,
  ShieldCheck,
  Share2,
  Ticket,
  ChevronLeft,
  Radio,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import api from '../services/api';
import { getSocket, joinEventRoom, leaveEventRoom } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BookingModal from '../components/BookingModal';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [realtimeNotice, setRealtimeNotice] = useState(null);

  // Fetch initial event from backend
  const fetchEvent = async () => {
    try {
      const res = await api.getEventById(id);
      if (res.success && res.event) {
        setEvent(res.event);
      }
    } catch (err) {
      setError(err.message || 'Event not found or failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  // Real-time Socket.IO room management & listener
  useEffect(() => {
    if (!id) return;

    // Join event room
    joinEventRoom(id);

    const socket = getSocket();

    const handleSeatUpdate = (payload) => {
      if (payload.eventId === id && payload.ticketCategories) {
        setEvent((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            ticketCategories: payload.ticketCategories
          };
        });

        setRealtimeNotice('Seat availability just updated live from server!');
        setTimeout(() => setRealtimeNotice(null), 4000);
      }
    };

    socket.on('seatAvailabilityUpdated', handleSeatUpdate);

    return () => {
      leaveEventRoom(id);
      socket.off('seatAvailabilityUpdated', handleSeatUpdate);
    };
  }, [id]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Event link copied to clipboard!', 'info');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-xl)', marginBottom: '32px' }} />
        <div className="skeleton" style={{ height: '36px', width: '50%', marginBottom: '16px' }} />
        <div className="skeleton" style={{ height: '20px', width: '30%', marginBottom: '32px' }} />
        <div className="skeleton" style={{ height: '120px', width: '100%' }} />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <div className="empty-state">
          <AlertTriangle className="empty-state-icon" style={{ color: 'var(--error)' }} />
          <h2 className="empty-state-title">Event Unavailable</h2>
          <p className="empty-state-desc">{error || 'The requested event could not be found.'}</p>
          <Link to="/events" className="btn btn-primary">
            Return to Explore Events
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(event.date).toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const totalSeats = event.ticketCategories?.reduce((acc, cat) => acc + (cat.availableSeats || 0), 0);
  const minPrice = event.ticketCategories?.reduce((min, cat) => (cat.price < min ? cat.price : min), event.ticketCategories[0]?.price ?? 0);

  return (
    <div style={{ padding: '30px 0 80px' }}>
      <div className="container">
        {/* Back Link & Breadcrumbs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <Link to="/events" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <ChevronLeft size={18} />
            <span>Back to All Events</span>
          </Link>

          <button onClick={handleShare} className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
            <Share2 size={14} />
            <span>Share Event</span>
          </button>
        </div>

        {/* Real-time Toast Flash */}
        {realtimeNotice && (
          <div
            style={{
              padding: '10px 18px',
              backgroundColor: 'rgba(34, 211, 238, 0.15)',
              border: '1px solid var(--highlight)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--highlight)',
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '20px',
              animation: 'fadeIn 0.3s ease'
            }}
          >
            <Radio size={16} />
            <span>{realtimeNotice}</span>
          </div>
        )}

        {/* Hero Banner Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '36px',
            marginBottom: '48px',
            alignItems: 'start'
          }}
        >
          {/* Poster Image */}
          <div style={{ position: 'relative', borderRadius: 'var(--radius-xl)', overflow: 'hidden', maxHeight: '420px', border: '1px solid var(--border-color)' }}>
            <img
              src={event.poster || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80'}
              alt={event.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';
              }}
            />
            <div style={{ position: 'absolute', top: '16px', left: '16px', display: 'flex', gap: '8px' }}>
              <span className="badge badge-primary">{event.category}</span>
              {event.status === 'cancelled' && <span className="badge badge-error">Cancelled</span>}
              {event.status === 'published' && <span className="badge badge-success">Live & Verified</span>}
            </div>
          </div>

          {/* Key Details & Booking Box */}
          <div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)', lineHeight: '1.2', marginBottom: '16px' }}>
              {event.title}
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Calendar size={18} color="var(--accent-secondary)" />
                <span style={{ color: '#FFFFFF', fontWeight: '600' }}>{formattedDate}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Clock size={18} color="var(--highlight)" />
                <span>{event.startTime} - {event.endTime}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MapPin size={18} color="var(--success)" />
                <span>{event.venue}, <strong>{event.location}</strong></span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <User size={18} color="var(--text-muted)" />
                <span>Hosted by: <strong style={{ color: '#FFFFFF' }}>{event.organiser?.name || 'Verified EventPass Organiser'}</strong></span>
              </div>
            </div>

            {/* Quick Pricing Card */}
            <div
              className="card"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                padding: '24px',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '20px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ticket Price</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--highlight)', fontFamily: 'var(--font-heading)' }}>
                    {minPrice === 0 ? 'FREE' : `Starts at ₹${minPrice.toLocaleString('en-IN')}`}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', color: 'var(--success)', fontSize: '0.85rem', fontWeight: '600' }}>
                    <Radio size={14} />
                    <span>Real-Time Sync</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {totalSeats > 0 ? `${totalSeats} total seats left` : 'Sold Out'}
                  </div>
                </div>
              </div>

              {event.status === 'cancelled' ? (
                <div style={{ padding: '14px', backgroundColor: 'var(--error-bg)', color: 'var(--error)', borderRadius: 'var(--radius-md)', textAlign: 'center', fontWeight: '600' }}>
                  This event has been cancelled by the organiser.
                </div>
              ) : (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '14px 20px', fontSize: '1.05rem' }}
                  disabled={totalSeats <= 0}
                >
                  <Ticket size={20} />
                  <span>{totalSeats > 0 ? 'Select Tickets & Reserve' : 'Sold Out'}</span>
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              <ShieldCheck size={16} color="var(--success)" />
              <span>Direct reservation guaranteed in MongoDB with atomic ticket decrement</span>
            </div>
          </div>
        </div>

        {/* Detailed Description & Ticket Inventory Breakdown */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px' }}>
          {/* Left: About the Event */}
          <div className="card" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '16px' }}>About This Event</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.8', whiteSpace: 'pre-line' }}>
              {event.description}
            </p>

            <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Venue Information</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                📍 {event.venue}, {event.location}, India
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '6px' }}>
                * Please arrive at least 30 minutes prior to {event.startTime} for smooth check-in and QR code verification.
              </p>
            </div>
          </div>

          {/* Right: Live Ticket Category Table */}
          <div className="card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.3rem' }}>Ticket Categories & Pricing</h3>
              <span className="badge badge-primary">Live Inventory</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {event.ticketCategories?.map((cat) => {
                const percentSold = Math.round((cat.soldTickets / cat.totalCapacity) * 100) || 0;
                const isSoldOut = cat.availableSeats <= 0;

                return (
                  <div
                    key={cat.categoryId}
                    style={{
                      padding: '16px',
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '1rem', color: '#FFFFFF' }}>{cat.name}</div>
                        <div style={{ fontSize: '0.8rem', color: isSoldOut ? 'var(--error)' : 'var(--text-secondary)' }}>
                          {isSoldOut ? 'Sold Out' : `${cat.availableSeats} of ${cat.totalCapacity} seats remaining`}
                        </div>
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--highlight)' }}>
                        {cat.price === 0 ? 'FREE' : `₹${cat.price.toLocaleString('en-IN')}`}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${percentSold}%`,
                          height: '100%',
                          backgroundColor: percentSold > 80 ? 'var(--error)' : 'var(--accent-primary)',
                          borderRadius: '3px'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '24px' }}
              disabled={totalSeats <= 0 || event.status === 'cancelled'}
            >
              Proceed to Reserve Seats
            </button>
          </div>
        </div>

        {/* Interactive Booking Modal */}
        {isModalOpen && (
          <BookingModal
            event={event}
            onClose={() => setIsModalOpen(false)}
            onBookingSuccess={(booking) => {
              // Update local state if needed
              fetchEvent();
            }}
          />
        )}
      </div>
    </div>
  );
};

export default EventDetails;
