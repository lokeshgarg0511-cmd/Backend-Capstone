import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Trash2, Calendar, MapPin, Tag, Plus, Save } from 'lucide-react';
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

const CreateEvent = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Technology');
  const [poster, setPoster] = useState('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('10:00 AM');
  const [endTime, setEndTime] = useState('05:00 PM');
  const [venue, setVenue] = useState('');
  const [location, setLocation] = useState('Delhi');
  const [status, setStatus] = useState('published');

  // Dynamic ticket categories
  const [ticketCategories, setTicketCategories] = useState([
    {
      categoryId: `CAT-${Date.now()}-1`,
      name: 'General Admission',
      price: 999,
      totalCapacity: 200,
      availableSeats: 200
    }
  ]);

  const [loading, setLoading] = useState(false);

  const handleAddCategory = () => {
    const newIdx = ticketCategories.length + 1;
    setTicketCategories([
      ...ticketCategories,
      {
        categoryId: `CAT-${Date.now()}-${newIdx}`,
        name: `Tier ${newIdx}`,
        price: 1499,
        totalCapacity: 100,
        availableSeats: 100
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
    if (field === 'totalCapacity') {
      updated[index].availableSeats = Number(value);
    }
    setTicketCategories(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !date || !venue || !location) {
      showToast('Please fill in all required event details', 'error');
      return;
    }

    setLoading(true);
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
        ticketCategories: ticketCategories.map((c) => ({
          ...c,
          price: Number(c.price),
          totalCapacity: Number(c.totalCapacity),
          availableSeats: Number(c.totalCapacity)
        })),
        status
      };

      const res = await api.createEvent(payload);
      if (res.success && res.event) {
        showToast('Event created successfully and persisted in MongoDB!', 'success');
        navigate('/dashboard/organiser/events');
      }
    } catch (err) {
      showToast(err.message || 'Failed to create event', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '860px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Create New Event</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Publish your event to the marketplace with custom ticket tiers and instant MongoDB persistence
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Core Event Info */}
        <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>1. Basic Event Information</h3>

          <div className="form-group">
            <label className="form-label">Event Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. India Developer & AI Conclave 2027"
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
              placeholder="Comprehensive summary of event schedule, key speakers, requirements, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">City / Region *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Bengaluru, Delhi, Mumbai"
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
              placeholder="https://images.unsplash.com/..."
              value={poster}
              onChange={(e) => setPoster(e.target.value)}
            />
          </div>
        </div>

        {/* Date, Time & Venue */}
        <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>2. Date, Time & Venue</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Event Date *</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Start Time *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 10:00 AM"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Time *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 06:00 PM"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Venue Name & Address *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Pragati Maidan Exhibition Complex, Hall 4"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Ticket Categories Builder */}
        <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem' }}>3. Ticket Categories & Capacities</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Define seating tiers, pricing in INR (₹), and capacity limits.
              </p>
            </div>

            <button type="button" onClick={handleAddCategory} className="btn btn-secondary btn-sm" style={{ gap: '6px' }}>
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
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr)) auto',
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
                    min="1"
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
                    title="Remove Tier"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => navigate('/dashboard/organiser/events')} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" style={{ padding: '14px 32px' }} disabled={loading}>
            <Save size={18} />
            <span>{loading ? 'Creating in MongoDB...' : 'Publish Event'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEvent;
