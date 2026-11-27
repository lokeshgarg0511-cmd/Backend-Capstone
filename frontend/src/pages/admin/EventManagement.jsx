import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Search, Trash2, Eye, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const EventManagement = () => {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [safeDeleteModalEvent, setSafeDeleteModalEvent] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.getEvents({
        status: statusFilter || undefined,
        search: search.trim() || undefined,
        limit: 50
      });
      if (res.success && res.events) {
        setEvents(res.events);
      }
    } catch (err) {
      showToast('Failed to load platform events', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [statusFilter]);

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
    if (!safeDeleteModalEvent) return;
    setIsProcessing(true);

    try {
      const res = await api.deleteEvent(safeDeleteModalEvent._id);
      if (res.success) {
        showToast(res.message || 'Safe deletion applied', 'info');
        setSafeDeleteModalEvent(null);
        fetchEvents();
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete event', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Global Event Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Inspect and administer all events created across the platform
          </p>
        </div>

        {/* Status Filters */}
        <div style={{ display: 'flex', gap: '8px', backgroundColor: 'var(--bg-secondary)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
          <button
            onClick={() => setStatusFilter('')}
            className={`btn btn-sm ${statusFilter === '' ? 'btn-primary' : 'btn-secondary'}`}
          >
            All
          </button>
          <button
            onClick={() => setStatusFilter('published')}
            className={`btn btn-sm ${statusFilter === 'published' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Published
          </button>
          <button
            onClick={() => setStatusFilter('draft')}
            className={`btn btn-sm ${statusFilter === 'draft' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Draft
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
      ) : events.length === 0 ? (
        <div className="empty-state">
          <Calendar className="empty-state-icon" />
          <h3 className="empty-state-title">No Events Found</h3>
          <p className="empty-state-desc">No events found matching the filter criteria.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Event Title</th>
                <th>Organiser</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td>
                    <div style={{ fontWeight: '600', color: '#FFF' }}>{ev.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ev.category}</div>
                  </td>
                  <td>
                    <div style={{ color: '#FFF' }}>{ev.organiser?.name || 'Organiser'}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ev.organiser?.email}</div>
                  </td>
                  <td>{ev.venue}, {ev.location}</td>
                  <td>{new Date(ev.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td>
                    <span className={`badge ${ev.status === 'published' ? 'badge-success' : ev.status === 'cancelled' ? 'badge-error' : 'badge-warning'}`}>
                      {ev.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Link to={`/events/${ev._id}`} className="btn btn-secondary btn-sm" title="View Public Page" style={{ padding: '6px 10px' }}>
                        <Eye size={14} />
                      </Link>
                      <button
                        onClick={() => handleToggleStatus(ev._id, ev.status)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                      >
                        {ev.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        onClick={() => setSafeDeleteModalEvent(ev)}
                        className="btn btn-danger btn-sm"
                        style={{ padding: '6px 10px' }}
                        title="Delete Event"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Safe Deletion Modal */}
      {safeDeleteModalEvent && (
        <div className="modal-overlay" onClick={() => setSafeDeleteModalEvent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <AlertTriangle size={48} color="var(--error)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>Admin Safe Event Deletion</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Are you sure you want to remove event <strong>"{safeDeleteModalEvent.title}"</strong>?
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
              <strong style={{ color: '#FFF' }}>Safe Deletion Guarantee:</strong>
              <p style={{ marginTop: '6px' }}>
                If this event has existing attendee bookings, it will be marked as <strong>cancelled</strong> to preserve attendee booking history and historical revenue records. If no bookings exist, it will be deleted from MongoDB.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setSafeDeleteModalEvent(null)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={handleSafeDelete}
                className="btn btn-danger"
                style={{ flex: 1 }}
                disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : 'Apply Safe Deletion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventManagement;
