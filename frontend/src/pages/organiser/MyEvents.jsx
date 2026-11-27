import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layers, PlusCircle, Edit, Trash2, Eye, Radio, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const MyEvents = () => {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalEvent, setDeleteModalEvent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchEvents = async () => {
    try {
      const res = await api.getOrganiserEvents();
      if (res.success && res.events) {
        setEvents(res.events);
      }
    } catch (err) {
      showToast('Failed to load your events', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleToggleStatus = async (eventId, currentStatus) => {
    const nextStatus = currentStatus === 'published' ? 'draft' : 'published';
    try {
      const res = await api.updateEventStatus(eventId, nextStatus);
      if (res.success) {
        showToast(`Event status updated to '${nextStatus}' in MongoDB`, 'success');
        fetchEvents();
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleSafeDelete = async () => {
    if (!deleteModalEvent) return;
    setIsDeleting(true);

    try {
      const res = await api.deleteEvent(deleteModalEvent._id);
      if (res.success) {
        showToast(res.message || 'Event processed according to Safe Deletion Policy', 'info');
        setDeleteModalEvent(null);
        fetchEvents();
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete event', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>My Events</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Manage listings, update ticket capacities, and publish/unpublish live events
          </p>
        </div>

        <Link to="/dashboard/organiser/create-event" className="btn btn-primary" style={{ gap: '8px' }}>
          <PlusCircle size={18} />
          <span>Create New Event</span>
        </Link>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton" style={{ height: '80px', width: '100%', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <Layers className="empty-state-icon" />
          <h3 className="empty-state-title">No Events Created Yet</h3>
          <p className="empty-state-desc">You have not created any events under this organiser account.</p>
          <Link to="/dashboard/organiser/create-event" className="btn btn-primary">
            Create Your First Event
          </Link>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Poster</th>
                <th>Title & Location</th>
                <th>Category</th>
                <th>Date & Time</th>
                <th>Capacity & Inventory</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => {
                const totalCap = ev.ticketCategories?.reduce((acc, c) => acc + c.totalCapacity, 0);
                const totalAvail = ev.ticketCategories?.reduce((acc, c) => acc + c.availableSeats, 0);
                const totalSold = ev.ticketCategories?.reduce((acc, c) => acc + (c.soldTickets || 0), 0);

                return (
                  <tr key={ev._id}>
                    <td style={{ width: '80px' }}>
                      <img
                        src={ev.poster}
                        alt={ev.title}
                        style={{ width: '60px', height: '42px', objectFit: 'cover', borderRadius: '6px' }}
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';
                        }}
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#FFF' }}>{ev.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📍 {ev.venue}, {ev.location}</div>
                    </td>
                    <td>{ev.category}</td>
                    <td>
                      <div>{new Date(ev.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ev.startTime}</div>
                    </td>
                    <td>
                      <div>
                        <strong style={{ color: 'var(--highlight)' }}>{totalSold}</strong> sold of {totalCap}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--success)' }}>
                        {totalAvail} seats available
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${ev.status === 'published' ? 'badge-success' : ev.status === 'cancelled' ? 'badge-error' : 'badge-warning'}`}>
                        {ev.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Link to={`/events/${ev._id}`} className="btn btn-secondary btn-sm" title="View Public Page" style={{ padding: '6px 10px' }}>
                          <Eye size={14} />
                        </Link>
                        <Link to={`/dashboard/organiser/edit-event/${ev._id}`} className="btn btn-secondary btn-sm" title="Edit Event" style={{ padding: '6px 10px' }}>
                          <Edit size={14} />
                        </Link>
                        <button
                          onClick={() => handleToggleStatus(ev._id, ev.status)}
                          className="btn btn-secondary btn-sm"
                          title={ev.status === 'published' ? 'Unpublish' : 'Publish'}
                          style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                        >
                          {ev.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          onClick={() => setDeleteModalEvent(ev)}
                          className="btn btn-danger btn-sm"
                          title="Safe Delete Event"
                          style={{ padding: '6px 10px' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Safe Deletion Modal */}
      {deleteModalEvent && (
        <div className="modal-overlay" onClick={() => setDeleteModalEvent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <AlertTriangle size={48} color="var(--error)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>Safe Event Deletion Policy</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Are you sure you want to remove event <strong>"{deleteModalEvent.title}"</strong>?
              </p>
            </div>

            <div
              style={{
                backgroundColor: 'var(--bg-secondary)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '24px',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                lineHeight: '1.6'
              }}
            >
              <strong style={{ color: '#FFF' }}>Automatic Policy Execution:</strong>
              <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
                <li>If the event has existing attendee bookings, it will be marked as <strong>cancelled</strong> to preserve attendee booking history and historical revenue records.</li>
                <li>If the event has 0 bookings, it will be permanently deleted from MongoDB.</li>
              </ul>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setDeleteModalEvent(null)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={handleSafeDelete}
                className="btn btn-danger"
                style={{ flex: 1 }}
                disabled={isDeleting}
              >
                {isDeleting ? 'Processing...' : 'Apply Safe Deletion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyEvents;
