import React, { useState } from 'react';
import { User, Mail, Shield, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const OrganiserProfile = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name cannot be empty', 'error');
      return;
    }

    setSaving(true);
    try {
      await updateProfile(name.trim());
      showToast('Organiser profile updated successfully in MongoDB!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '6px' }}>Organiser Profile</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Manage your verified promoter credentials and organization details
        </p>
      </div>

      <div className="card" style={{ padding: '36px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Organiser / Organization Name</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '40px' }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Registered Business Email</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px' }} />
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '40px', opacity: 0.7, cursor: 'not-allowed' }}
                value={user?.email || ''}
                disabled
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Platform Role</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Shield size={16} color="var(--accent-secondary)" style={{ position: 'absolute', left: '14px' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '40px', textTransform: 'capitalize', opacity: 0.7, cursor: 'not-allowed' }}
                value={user?.role || 'Organiser'}
                disabled
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }} disabled={saving}>
            <Save size={16} />
            <span>{saving ? 'Updating...' : 'Save Profile'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default OrganiserProfile;
