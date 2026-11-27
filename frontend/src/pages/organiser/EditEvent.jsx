import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const categories = [
  'Music',
  'Technology',
  'Business',
  'Education',
  'Workshops',
  'Sports',
  'Comedy',
  'Art',
  'Entertainment',
  'Cultural',
  'Other'
];

const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [poster, setPoster] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [venue, setVenue] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('published');
  const [ticketCategories, setTicketCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.getEventById(id);
        if (res.success && res.event) {
          const ev = res.event;
          setTitle(ev.title);
          setDescription(ev.description);
          setCategory(ev.category);
          setPoster(ev.poster);
          setDate(ev.date ? new Date(ev.date).toISOString().split('T')[0] : '');
          setStartTime(ev.startTime);
          setEndTime(ev.endTime);
          setVenue(ev.venue);
          setLocation(ev.location);
          setStatus(ev.status);
          setTicketCategories(ev.ticketCategories || []);
        }
      } catch (err) {
        showToast('Failed to load event data', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleAddCategory = () => {
    const newIdx = ticketCategories.length + 1;
    setTicketCategories([
      ...ticketCategories,
      {
        categoryId: `CAT-${Date.now()}-${newIdx}`,
        name: `Tier ${newIdx}`,
        price: 999,
        totalCapacity: 100,
        availableSeats: 100,
        soldTickets: 0
      }
    ]);
  };

  const handleRemoveCategory = (index) => {
    if (ticketCategories.length <= 1) {
      showToast('At least one ticket category is required', 'error');
      return;
    }
    setTicketCategories(ticketCategories.filter((_, i) => i !== index));
  };

  const handleCategoryChange = (index, field, value) => {
    const updated = [...ticketCategories];
    updated[index][field] = value;
    setTicketCategories(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        title,
        description,
        category,
        poster,
        date: new Date(date).toISOString(),
        startTime,
        endTime,
        venue,
        location,
        status,
        ticketCategories: ticketCategories.map((c) => ({
          ...c,
          price: Number(c.price),
          totalCapacity: Number(c.totalCapacity)
        }))
      };

      const res = await api.updateEvent(id, payload);
      if (res.success) {
        showToast('Event updated successfully in MongoDB!', 'success');
        navigate('/dashboard/organiser/events');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update event', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="skeleton" style={{ height: '400px' }} />;
  }

  return (
    <div style={{ maxWidth: '860px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Edit Event</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Modify event details, capacities or publish status
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
          <div className="form-group">
            <label className="form-label">Event Title *</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">City / Region</label>
              <input
                type="text"
                className="form-input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Poster Image URL</label>
            <input
              type="url"
              className="form-input"
              value={poster}
              onChange={(e) => setPoster(e.target.value)}
            />
          </div>
        </div>

        <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Date, Time & Venue</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Event Date</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Start Time</label>
              <input
                type="text"
                className="form-input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Time</label>
              <input
                type="text"
                className="form-input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Venue Name & Address</label>
            <input
              type="text"
              className="form-input"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Publication Status</label>
            <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="cancelled">Cancelled</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Ticket Categories */}
        <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Ticket Categories</h3>
            <button type="button" onClick={handleAddCategory} className="btn btn-secondary btn-sm">
              <Plus size={14} />
              <span>Add Tier</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {ticketCategories.map((cat, idx) => (
              <div
                key={cat.categoryId || idx}
                style={{
                  padding: '20px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr)) auto',
                  gap: '16px',
                  alignItems: 'end'
                }}
              >
                <div>
                  <label className="form-label">Tier Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={cat.name}
                    onChange={(e) => handleCategoryChange(idx, 'name', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    min="0"
                    value={cat.price}
                    onChange={(e) => handleCategoryChange(idx, 'price', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Total Capacity</label>
                  <input
                    type="number"
                    className="form-input"
                    min={cat.soldTickets || 1}
                    value={cat.totalCapacity}
                    onChange={(e) => handleCategoryChange(idx, 'totalCapacity', e.target.value)}
                    required
                  />
                </div>

                {ticketCategories.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(idx)}
                    className="btn btn-danger btn-sm"
                    style={{ padding: '10px' }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => navigate('/dashboard/organiser/events')} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" style={{ padding: '14px 32px' }} disabled={saving}>
            <Save size={18} />
            <span>{saving ? 'Updating...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;
