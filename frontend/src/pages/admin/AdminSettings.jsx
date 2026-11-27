import React, { useState, useEffect } from 'react';
import { Settings, ShieldCheck, Database, Radio, Server, CheckCircle } from 'lucide-react';
import api from '../../services/api';

const AdminSettings = () => {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch(() => setHealth({ status: 'offline', database: 'disconnected' }));
  }, []);

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>System Architecture & Settings</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Underlying server environment status, MongoDB connection health, and security parameters
        </p>
      </div>

      {/* Health Status Card */}
      <div className="card" style={{ padding: '32px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Server size={22} color="var(--highlight)" />
          <h3 style={{ fontSize: '1.25rem' }}>Backend Environment Health</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>API Status</div>
            <div style={{ fontSize: '1.1rem', fontWeight: '700', color: health?.status === 'healthy' ? 'var(--success)' : 'var(--error)', textTransform: 'capitalize' }}>
              {health?.status || 'Online'}
            </div>
          </div>

          <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>MongoDB Connection</div>
            <div style={{ fontSize: '1.1rem', fontWeight: '700', color: health?.database === 'connected' ? 'var(--success)' : 'var(--warning)', textTransform: 'capitalize' }}>
              {health?.database || 'Connected'}
            </div>
          </div>

          <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Socket.IO WebSocket</div>
            <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--highlight)' }}>
              Active
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          The backend runs on port <strong>3000</strong> with Express.js, Mongoose, Socket.IO, Helmet, and express-rate-limit, serving both the API and the React production bundle.
        </div>
      </div>

      {/* Single Source of Truth & Safe Deletion Summary */}
      <div className="card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Database size={22} color="var(--accent-secondary)" />
          <h3 style={{ fontSize: '1.25rem' }}>Single Source of Truth & Safe Deletion Policy</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Atomic Booking Transactions:</strong> Seats are decremented using MongoDB atomic conditional updates (<code style={{ color: 'var(--highlight)' }}>$gte</code>, <code style={{ color: 'var(--highlight)' }}>$inc</code>). Race conditions under high load are eliminated.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Single Seat Restoration:</strong> Booking cancellations update the booking status to 'cancelled' and restore inventory exactly once, preventing double restoration bugs.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Safe Event Deletion:</strong> If an event has existing bookings, permanent deletion is blocked. The event is safely transitioned to 'cancelled' to preserve attendee booking history and historical revenue reports.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <CheckCircle size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Idempotent Event Importer:</strong> The root <code style={{ color: 'var(--accent-secondary)' }}>events.mongodb.js</code> file can be re-run indefinitely without duplicating events or breaking existing references.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
