import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, CheckCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const ContactUs = () => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    setSubmitted(true);
    showToast('Your message has been sent to the EventPass support team!', 'success');
  };

  return (
    <div style={{ padding: '60px 0 100px' }}>
      <div className="container">
        <div style={{ textAlign: 'center', maxWidth: '650px', margin: '0 auto 60px' }}>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '16px' }}>We'd Love to Hear From You</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
            Have questions about an event booking, organiser onboarding, or platform technical integration? Reach out anytime.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'start' }}>
          {/* Contact Details Card */}
          <div>
            <div className="card" style={{ padding: '36px', backgroundColor: 'var(--bg-secondary)', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '24px' }}>Platform Contact Center</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(139, 92, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-secondary)', flexShrink: 0 }}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Email Inquiries</div>
                    <div style={{ fontWeight: '600', color: '#FFF' }}>support@eventpass.com</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Response within 24 hours</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(34, 211, 238, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--highlight)', flexShrink: 0 }}>
                    <Phone size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Toll-Free Support</div>
                    <div style={{ fontWeight: '600', color: '#FFF' }}>1800-200-PASS (7277)</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Mon - Sat, 9:00 AM - 7:00 PM IST</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(34, 197, 94, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)', flexShrink: 0 }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Engineering Headquarters</div>
                    <div style={{ fontWeight: '600', color: '#FFF' }}>Cyber City Hub, DLF Phase 2</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Gurugram, Haryana, India</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '24px' }}>
              <h4 style={{ fontSize: '1rem', marginBottom: '8px', color: 'var(--highlight)' }}>Are you an Event Organiser?</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6' }}>
                Join hundreds of verified concert promoters, conference hosts, and sports organizers. Register as an Organiser to start listing your events instantly.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="card" style={{ padding: '40px' }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Send Us a Message</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '28px' }}>
              Fill out the form below and our customer experience team will get in touch.
            </p>

            {submitted ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <CheckCircle size={48} color="var(--success)" style={{ margin: '0 auto 16px' }} />
                <h4 style={{ fontSize: '1.3rem', marginBottom: '8px', color: '#FFFFFF' }}>Message Dispatched!</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '24px' }}>
                  Thank you, <strong>{formData.name}</strong>. A support ticket has been created and our team will reply to <strong>{formData.email}</strong> shortly.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: '', email: '', subject: '', message: '' });
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Rahul Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="e.g. rahul@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Question about Booking Cancellation or Organiser Portal"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea
                    className="form-textarea"
                    rows={5}
                    placeholder="How can we assist you today?"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px' }}>
                  <Send size={18} />
                  <span>Dispatch Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
