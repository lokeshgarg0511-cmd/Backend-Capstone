import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, Search } from 'lucide-react';

const NotFound = () => {
  return (
    <div style={{ padding: '100px 0', textAlign: 'center' }}>
      <div className="container" style={{ maxWidth: '540px' }}>
        <Compass size={64} color="var(--accent-secondary)" style={{ margin: '0 auto 20px', opacity: 0.8 }} />
        <h1 style={{ fontSize: '3rem', marginBottom: '12px', fontFamily: 'var(--font-heading)' }}>404</h1>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '14px', color: '#FFF' }}>Page Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '32px' }}>
          The page or event ticket resource you are looking for doesn't exist or has been moved.
        </p>
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            <span>Return Home</span>
          </Link>
          <Link to="/events" className="btn btn-secondary">
            <Search size={16} />
            <span>Explore Events</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
