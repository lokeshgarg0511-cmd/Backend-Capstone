import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Database, Zap, Layers, Cpu, Award } from 'lucide-react';

const AboutUs = () => {
  return (
    <div style={{ padding: '60px 0 100px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 60px' }}>
          <div className="badge badge-primary" style={{ marginBottom: '16px' }}>
            Academic Capstone Full-Stack Architecture
          </div>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', marginBottom: '20px' }}>
            Engineered for High-Concurrency, <span className="gradient-accent-text">Real-Time Event Ticketing</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.7' }}>
            EventPass was engineered as a comprehensive, production-grade event ticketing platform. Built on the core principle that MongoDB is the absolute single source of truth, eliminating race conditions, double cancellations, and overbooking.
          </p>
        </div>

        {/* Core Pillars */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '28px', marginBottom: '70px' }}>
          <div className="card">
            <Database size={32} color="var(--highlight)" style={{ marginBottom: '18px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>MongoDB Single Source of Truth</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6' }}>
              Every event creation, ticket seat reservation, cancellation, and status transition is executed directly against MongoDB with atomic operators ($inc, $gte, $setOnInsert) and transactional consistency.
            </p>
          </div>

          <div className="card">
            <Zap size={32} color="var(--accent-secondary)" style={{ marginBottom: '18px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Socket.IO Real-Time Engine</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6' }}>
              Instant room-based live seat synchronization. When any attendee reserves or cancels a ticket, all connected clients viewing that event receive instant seat availability updates without reloading.
            </p>
          </div>

          <div className="card">
            <ShieldCheck size={32} color="var(--success)" style={{ marginBottom: '18px' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Role-Based Access Control (RBAC)</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.6' }}>
              Strict multi-tier authorization on backend Express middleware for three distinct user roles: Attendee, Organiser, and Platform Admin. Sensitive operations are strictly verified server-side.
            </p>
          </div>
        </div>

        {/* Technology Architecture Section */}
        <div className="card" style={{ padding: '40px', backgroundColor: 'var(--bg-secondary)', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '24px' }}>System Architecture & Stack</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
            <div>
              <h4 style={{ color: 'var(--highlight)', fontSize: '1.1rem', marginBottom: '12px' }}>Backend Tier</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <li>• Node.js runtime & Express.js MVC framework</li>
                <li>• Mongoose ODM with schema validations & compound indexes</li>
                <li>• Socket.IO WebSocket server with event-specific rooms</li>
                <li>• bcrypt for cryptographic password hashing</li>
                <li>• jsonwebtoken (JWT) for stateless session authentication</li>
                <li>• Node.js native crypto module for booking codes (EVP-XXXXX)</li>
                <li>• Express-rate-limit, Helmet security headers, CORS</li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: 'var(--accent-secondary)', fontSize: '1.1rem', marginBottom: '12px' }}>Frontend Tier</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <li>• React.js with Vite high-speed bundler</li>
                <li>• React Router DOM v6 with role-guarded routes</li>
                <li>• Fetch API with centralized request service</li>
                <li>• React Context API (AuthContext, ToastContext)</li>
                <li>• Socket.IO Client for live seat count synchronization</li>
                <li>• Lucide React modern iconography</li>
                <li>• Production CSS design system with strict color palette</li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: 'var(--success)', fontSize: '1.1rem', marginBottom: '12px' }}>Guarantees</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <li>• Safe Event Deletion: Preserves bookings & revenue history</li>
                <li>• Concurrency Safety: Atomic conditional seat decrement</li>
                <li>• Single Seat Restoration: Prevents duplicate cancellations</li>
                <li>• Idempotent Data Import: events.mongodb.js prevents dupes</li>
                <li>• Protected Admin: CLI setup, zero public registration</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center' }}>
          <Link to="/events" className="btn btn-primary btn-lg">
            Explore All Live Events
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
