import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Calendar, Tag, Filter, X, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import EventCard from '../components/EventCard';

const categories = [
  'All',
  'Music',
  'Technology',
  'Business',
  'Education',
  'Workshops',
  'Sports',
  'Comedy',
  'Art',
  'Entertainment',
  'Cultural'
];

const locations = [
  'All',
  'Delhi',
  'Mumbai',
  'Bengaluru',
  'Hyderabad',
  'Gurugram',
  'Jaipur',
  'Chandigarh',
  'Panipat'
];

const ExploreEvents = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Search & Filter State
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [location, setLocation] = useState(searchParams.get('location') || 'All');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'date-asc');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  // Data State
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync state with URL params on mount
  useEffect(() => {
    if (searchParams.get('search')) setSearch(searchParams.get('search'));
    if (searchParams.get('category')) setCategory(searchParams.get('category'));
    if (searchParams.get('location')) setLocation(searchParams.get('location'));
  }, [searchParams]);

  // Fetch events from backend API
  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        search: search.trim(),
        category: category !== 'All' ? category : undefined,
        location: location !== 'All' ? location : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort,
        page,
        limit: 9
      };

      const res = await api.getEvents(params);
      if (res.success) {
        setEvents(res.events || []);
        setTotal(res.total || 0);
        setTotalPages(res.totalPages || 1);
      }
    } catch (err) {
      setError(err.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [category, location, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEvents();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setLocation('All');
    setStartDate('');
    setEndDate('');
    setMaxPrice('');
    setSort('date-asc');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.4rem', marginBottom: '8px' }}>Explore Events</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
            Discover upcoming live concerts, tech summits, cultural fests and workshops across India.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div
          className="card"
          style={{
            padding: '24px',
            marginBottom: '36px',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)'
          }}
        >
          <form onSubmit={handleSearchSubmit}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '16px',
                marginBottom: '16px'
              }}
            >
              {/* Search Bar */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Search Query</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px' }} />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    placeholder="Search title, venue..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Location Select */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Location / City</label>
                <select
                  className="form-select"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setPage(1);
                  }}
                >
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc === 'All' ? 'All Locations' : loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Date */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">From Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              {/* Max Price */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Max Price (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g. 2000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  min="0"
                />
              </div>
            </div>

            {/* Filter Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Filter size={14} />
                  <span>Apply Filters</span>
                </button>
                <button type="button" onClick={handleResetFilters} className="btn btn-secondary btn-sm">
                  <X size={14} />
                  <span>Reset</span>
                </button>
              </div>

              {/* Sort Dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Sort by:</span>
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '6px 12px', fontSize: '0.85rem' }}
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="date-asc">Date: Earliest First</option>
                  <option value="date-desc">Date: Latest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="title-asc">Title: Alphabetical</option>
                </select>
              </div>
            </div>
          </form>

          {/* Category Horizontal Pills */}
          <div
            style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              paddingTop: '20px',
              marginTop: '16px',
              borderTop: '1px solid var(--border-color)'
            }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '9999px', fontSize: '0.82rem', padding: '6px 14px' }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Showing <strong>{events.length}</strong> of <strong>{total}</strong> verified events
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '28px' }}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="card" style={{ height: '360px' }}>
                <div className="skeleton" style={{ height: '180px', marginBottom: '16px' }} />
                <div className="skeleton" style={{ height: '24px', width: '60%', marginBottom: '12px' }} />
                <div className="skeleton" style={{ height: '16px', width: '90%', marginBottom: '8px' }} />
                <div className="skeleton" style={{ height: '16px', width: '40%' }} />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="empty-state">
            <h3 className="empty-state-title" style={{ color: 'var(--error)' }}>Error Loading Events</h3>
            <p className="empty-state-desc">{error}</p>
            <button onClick={fetchEvents} className="btn btn-secondary">
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && events.length === 0 && (
          <div className="empty-state">
            <Search className="empty-state-icon" />
            <h3 className="empty-state-title">No Events Found</h3>
            <p className="empty-state-desc">
              We couldn't find any events matching your selected criteria. Try adjusting your filters or resetting them.
            </p>
            <button onClick={handleResetFilters} className="btn btn-primary">
              Clear All Filters
            </button>
          </div>
        )}

        {/* Event Cards Grid */}
        {!loading && !error && events.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '28px' }}>
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '12px',
              marginTop: '48px'
            }}
          >
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn btn-secondary btn-sm"
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>

            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="btn btn-secondary btn-sm"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExploreEvents;
