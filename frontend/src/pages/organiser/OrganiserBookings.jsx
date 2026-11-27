import React, { useState, useEffect } from 'react';
import { FileCheck, Search, Calendar, User, Ticket } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const OrganiserBookings = () => {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch organiser's events first
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.getOrganiserEvents();
        if (res.success && res.events) {
          setEvents(res.events);
          if (res.events.length > 0) {
            setSelectedEventId(res.events[0]._id);
          }
        }
      } catch (err) {
        showToast('Failed to load organiser events', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Fetch bookings for the selected event
  useEffect(() => {
    if (!selectedEventId) {
      setBookings([]);
      return;
    }

    const fetchEventBookings = async () => {
      setLoading(true);
      try {
        const res = await api.getEventBookings(selectedEventId);
        if (res.success && res.bookings) {
          setBookings(res.bookings);
        }
      } catch (err) {
        showToast('Failed to load attendee bookings', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchEventBookings();
  }, [selectedEventId]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Attendee Bookings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Inspect attendee registration lists, booking codes, and seat assignments
          </p>
        </div>

        {events.length > 0 && (
          <div style={{ minWidth: '260px' }}>
            <label className="form-label" style={{ marginBottom: '4px' }}>Filter by Event</label>
            <select
              className="form-select"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
            >
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton" style={{ height: '56px' }} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <FileCheck className="empty-state-icon" />
          <h3 className="empty-state-title">No Events Available</h3>
          <p className="empty-state-desc">You must create an event first before managing attendee bookings.</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <Ticket className="empty-state-icon" />
          <h3 className="empty-state-title">No Bookings Yet for This Event</h3>
          <p className="empty-state-desc">No tickets have been reserved yet. When attendees book passes, they will appear here in real-time.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Booking Code</th>
                <th>Attendee</th>
                <th>Email</th>
                <th>Tier</th>
                <th>Quantity</th>
                <th>Revenue</th>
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
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{b.attendee?.email || 'N/A'}</td>
                  <td>{b.ticketCategoryName}</td>
                  <td>{b.numberOfTickets} seat(s)</td>
                  <td>₹{b.totalAmount.toLocaleString('en-IN')}</td>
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

export default OrganiserBookings;
