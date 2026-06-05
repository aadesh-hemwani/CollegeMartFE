import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Sun, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../lib/api';
import { useToast } from '../components/ui/Toast';
import './Profile.css';

export default function Profile() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState(null);
  const toast = useToast();

  useEffect(() => {
    if (user?.id) {
      api.getProfile(user.id).then(setProfile).catch(() => {});
    }
  }, [user]);

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    : user?.email?.[0]?.toUpperCase() || '?';

  const handleSignOut = async () => {
    await signOut();
    toast.info('Signed out');
    window.location.href = '/';
  };

  return (
    <div className="profile-page">
      <motion.div
        className="profile-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="profile-avatar">{initials}</div>
        <div className="profile-name">{profile?.full_name || user?.user_metadata?.full_name || 'Student'}</div>
        <div className="profile-email">{user?.email}</div>
        <div className="profile-badge">
          <ShieldCheck size={14} />
          {profile?.is_verified ? 'Verified Student' : 'Student'}
        </div>
      </motion.div>

      {profile && (
        <div className="profile-stats">
          <div style={{ textAlign: 'center' }}>
            <div className="profile-stat-value">{profile.active_listings_count}</div>
            <div className="profile-stat-label">Active Listings</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="profile-stat-value">{profile.campus_name?.split(' ')[0] || '—'}</div>
            <div className="profile-stat-label">Campus</div>
          </div>
        </div>
      )}

      <div className="profile-actions">
        <button className="profile-action" onClick={toggleTheme}>
          <span className="profile-action-icon">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </span>
          {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        </button>

        <button className="profile-action profile-action-danger" onClick={handleSignOut}>
          <span className="profile-action-icon"><LogOut size={20} color="var(--color-error)" /></span>
          Sign Out
        </button>
      </div>
    </div>
  );
}
