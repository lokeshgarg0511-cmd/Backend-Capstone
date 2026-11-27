import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Tag, Users } from 'lucide-react';

const EventCard = ({ event }) => {
  if (!event) return null;

  const minPrice = event.ticketCategories?.reduce(
    (min, cat) => (cat.price < min ? cat.price : min),
    event.ticketCategories[0]?.price ?? 0
  );

  const totalAvailable = event.ticketCategories?.reduce((acc, cat) => acc + (cat.availableSeats || 0), 0);

  const formattedDate = new Date(event.date).toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div
      className="card card-interactive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: 0,
        height: '100%',
        borderRadius: 'var(--radius-lg)'
      }}
    >
      {/* Event Poster Header */}
      <div style={{ position: 'relative', width: '100%', height: '190px', overflow: 'hidden' }}>
        <img
          src={event.poster || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80'}
          alt={event.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';
          }}
          onMouseEnter={(e) => (e.target.style.transform = 'scale(1.05)')}
          onMouseLeave={(e) => (e.target.style.transform = 'scale(1)')}
        />
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            display: 'flex',
            gap: '8px'
          }}
        >
          <span className="badge badge-primary">{event.category}</span>
          {event.status === 'cancelled' && <span className="badge badge-error">Cancelled</span>}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '12px',
            backgroundColor: 'rgba(11, 16, 32, 0.8)',
            backdropFilter: 'blur(6px)',
            padding: '4px 10px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.8rem',
            fontWeight: '600',
            color: 'var(--highlight)'
          }}
        >
          {totalAvailable > 0 ? `${totalAvailable} seats left` : 'Sold Out'}
        </div>
      </div>

      {/* Card Body */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1, gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-secondary)', fontSize: '0.82rem', fontWeight: '600' }}>
          <Calendar size={14} />
          <span>{formattedDate} • {event.startTime}</span>
        </div>

        <h3
          style={{
            fontSize: '1.12rem',
            lineHeight: '1.4',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {event.title}
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          <MapPin size={14} color="var(--highlight)" style={{ flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {event.venue}, {event.location}
          </span>
        </div>

        {/* Footer with Price and CTA */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Starts from</div>
            <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#FFFFFF', fontFamily: 'var(--font-heading)' }}>
              {minPrice === 0 ? 'FREE' : `₹${minPrice.toLocaleString('en-IN')}`}
            </div>
          </div>
          <Link to={`/events/${event._id}`} className="btn btn-primary btn-sm">
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
