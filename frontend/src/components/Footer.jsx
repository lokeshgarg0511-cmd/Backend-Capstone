import React from 'react';
import { Link } from 'react-router-dom';
import { Ticket, MapPin, Mail, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
        paddingTop: '60px',
        paddingBottom: '30px',
        marginTop: 'auto'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '40px',
            marginBottom: '48px'
          }}
        >
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--highlight) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Ticket size={20} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: '1.3rem', fontWeight: '800', fontFamily: 'var(--font-heading)' }}>
                Event<span style={{ color: 'var(--highlight)' }}>Pass</span>
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '20px' }}>
              India's next-generation event ticket booking and verification ecosystem. Live seat tracking, secure reservations, and transparent booking management.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <ShieldCheck size={16} color="var(--success)" />
              <span>100% Verified Organisers & Venues</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '18px', color: '#FFFFFF' }}>Platform</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <li><Link to="/events" style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#FFF'} onMouseLeave={(e) => e.target.style.color = ''}>Explore All Events</Link></li>
              <li><Link to="/events?category=Music" style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#FFF'} onMouseLeave={(e) => e.target.style.color = ''}>Live Music & Concerts</Link></li>
              <li><Link to="/events?category=Technology" style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#FFF'} onMouseLeave={(e) => e.target.style.color = ''}>Tech Summits & Hackathons</Link></li>
              <li><Link to="/events?category=Comedy" style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#FFF'} onMouseLeave={(e) => e.target.style.color = ''}>Stand-Up Comedy Specials</Link></li>
              <li><Link to="/events?category=Cultural" style={{ transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#FFF'} onMouseLeave={(e) => e.target.style.color = ''}>Heritage & Cultural Fests</Link></li>
            </ul>
          </div>

          {/* Popular Cities */}
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '18px', color: '#FFFFFF' }}>Major Hubs</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <li><Link to="/events?location=Delhi">Delhi NCR & Gurugram</Link></li>
              <li><Link to="/events?location=Mumbai">Mumbai Metropolitan</Link></li>
              <li><Link to="/events?location=Bengaluru">Bengaluru Tech Hub</Link></li>
              <li><Link to="/events?location=Hyderabad">Hyderabad City of Pearls</Link></li>
              <li><Link to="/events?location=Chandigarh">Chandigarh & Punjab Region</Link></li>
              <li><Link to="/events?location=Jaipur">Jaipur Royal Heritage</Link></li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '18px', color: '#FFFFFF' }}>Support & Trust</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <li><Link to="/about">About EventPass</Link></li>
              <li><Link to="/contact">Help & Contact Center</Link></li>
              <li><Link to="/login">Organiser Portal Login</Link></li>
              <li><Link to="/register">Create Organiser Account</Link></li>
              <li><Link to="/about">Academic Project Specifications</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            fontSize: '0.85rem',
            color: 'var(--text-muted)'
          }}
        >
          <div>
            © {new Date().getFullYear()} EventPass Platform. Built for Production Academic Capstone.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>Engineered with</span>
            <Heart size={14} color="var(--error)" fill="var(--error)" />
            <span>using React, Express, MongoDB & Socket.IO</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
