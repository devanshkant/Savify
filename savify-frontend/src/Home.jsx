import React, { useEffect, useState } from 'react';
import {
  Heart, Plus, Droplets, Hospital, Activity, Users,
  PlusCircle, Bell, LogOut, MapPin, Loader2, X, BellRing,
  Clock, AlertCircle, CheckCircle, Wifi, WifiOff, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from './api/axios';
import useWebSocket from './hooks/useWebSocket';
import './styles/home.css';
import { BLOOD_GROUP_ENUM_TO_LABEL } from './constants/bloodGroups';

const URGENCY_COLOR = {
  HIGH: { bg: 'rgba(193,64,61,0.12)', text: '#C1403D', border: 'rgba(193,64,61,0.3)', label: 'CRITICAL' },
  MEDIUM: { bg: 'rgba(224,120,86,0.12)', text: '#E07856', border: 'rgba(224,120,86,0.3)', label: 'URGENT' },
  LOW: { bg: 'rgba(90,122,107,0.12)', text: '#5A7A6B', border: 'rgba(90,122,107,0.3)', label: 'STANDARD' },
};

// ── NotificationCard ─────────────────────────────────────────────────────────
const NotificationCard = ({ notif, onDismiss }) => {
  const bloodLabel = BLOOD_GROUP_ENUM_TO_LABEL[notif.bloodType] || notif.bloodType;
  const urgency = URGENCY_COLOR[notif.urgency] || URGENCY_COLOR.MEDIUM;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timerId = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timerId);
  }, []);
  const timeAgo = notif.receivedAt ? Math.max(0, Math.floor((now - new Date(notif.receivedAt)) / 1000)) : 0;
  const timeLabel = timeAgo < 60 ? `${timeAgo}s ago` : `${Math.floor(timeAgo / 60)}m ago`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -30, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 30, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      className="notif-card"
    >
      {/* Blood type badge */}
      <div style={{
        minWidth: 56, height: 56, borderRadius: 18,
        background: `linear-gradient(135deg, var(--crimson), var(--terracotta))`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 8px 24px rgba(193,64,61,0.28)',
        flexShrink: 0
      }}>
        <span style={{
          fontFamily: "'Crimson Pro', serif", fontSize: '1.4rem',
          fontWeight: 800, color: 'white'
        }}>{bloodLabel}</span>
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
          <span style={{
            fontFamily: "'Crimson Pro', serif", fontWeight: 800,
            fontSize: '1.05rem', color: 'var(--forest)', whiteSpace: 'nowrap',
            overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '220px'
          }}>{notif.hospitalName}</span>
          <span className="urgency-badge" style={{
            background: urgency.bg, color: urgency.text, borderColor: urgency.border
          }}>{urgency.label}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
          <Droplets size={13} style={{ color: 'var(--crimson)', flexShrink: 0 }} />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--forest)' }}>
            {notif.unitsRequired} unit{notif.unitsRequired !== 1 ? 's' : ''} of {bloodLabel} needed
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <MapPin size={12} style={{ color: 'var(--sage)', flexShrink: 0 }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--sage)', fontWeight: 600 }}>
            {notif.address}
          </span>
        </div>
      </div>

      {/* Right side: time + dismiss */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem', flexShrink: 0 }}>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--sage)', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {timeLabel}
        </span>
        <button
          onClick={() => onDismiss(notif.requestId)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--sage)', opacity: 0.4, padding: '2px',
            transition: 'opacity 0.2s', borderRadius: 8,
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '1'}
          onMouseLeave={e => e.currentTarget.style.opacity = '0.4'}
          title="Dismiss"
        >
          <X size={16} />
        </button>
      </div>
    </motion.div>
  );
};

// ── DonorView ────────────────────────────────────────────────────────────────
const DonorView = ({ isAvailable, availabilityLoading, onToggle, userId }) => {
  const { notifications, connected, dismiss, clearAll } = useWebSocket();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: 'easeOut' }}
      style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}
    >
      {/* Hero + availability */}
      <section style={{ textAlign: 'center' }}>
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.9, ease: 'easeOut' }}
        >
          <h1 className="font-display" style={{ margin: 0 }}>
            <span style={{ display: 'block', fontSize: 'clamp(3rem, 8vw, 6rem)', fontWeight: 800, color: 'var(--forest)', lineHeight: 0.95, marginBottom: '0.25rem' }}>
              Find Someone to
            </span>
            <span style={{ display: 'block', fontSize: 'clamp(3rem, 8vw, 6rem)', fontWeight: 800, color: 'var(--crimson)', lineHeight: 0.95, marginBottom: '1.5rem' }}>
              Save Today
            </span>
          </h1>
          <div style={{
            width: 120, height: 5,
            background: 'linear-gradient(90deg, var(--crimson), var(--terracotta), var(--sage))',
            borderRadius: 10, margin: '0 auto'
          }} />
        </motion.div>

        {/* Stat + availability row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', marginTop: '2.5rem' }}
        >
          {/* Availability toggle card */}
          <div className="organic-card" style={{ textAlign: 'center', minWidth: 200 }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--sage)', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '1rem' }}>
              Availability
            </div>
            <button
              type="button"
              onClick={onToggle}
              disabled={availabilityLoading || !userId}
              className="avail-track"
              style={{
                background: isAvailable
                  ? 'linear-gradient(135deg, var(--sage), #4CAF50)'
                  : '#D1C9C0',
                margin: '0 auto',
                display: 'flex',
              }}
            >
              <div
                className="avail-thumb"
                style={{ transform: isAvailable ? 'translateX(26px)' : 'translateX(0)' }}
              />
            </button>
            {availabilityLoading && <Loader2 size={14} style={{ color: 'var(--sage)', animation: 'spin 1s linear infinite', marginTop: '0.5rem' }} />}
            <span style={{
              fontSize: '0.7rem', fontWeight: 800, marginTop: '0.75rem', display: 'block',
              letterSpacing: '0.12em', textTransform: 'uppercase',
              color: isAvailable ? 'var(--sage)' : '#A89E94'
            }}>
              {isAvailable ? '✓ Ready to Help' : 'Offline'}
            </span>
          </div>
        </motion.div>
      </section>

      {/* Emergency Feed */}
      <section id="feed">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}
        >
          <div>
            <h2 className="font-display" style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--forest)', marginBottom: '0.35rem' }}>
              Emergency Feed
            </h2>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--sage)', textTransform: 'uppercase', letterSpacing: '0.12em', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.8 }}>
              <MapPin size={13} style={{ color: 'var(--terracotta)' }} />
              Real-time alerts from hospitals within 5 km
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* WebSocket connection status */}
            <span className={`conn-pill ${connected ? 'live' : 'offline'}`}>
              {connected
                ? <><div className="live-dot" /><Wifi size={12} />Live</>
                : <><WifiOff size={12} />Offline</>
              }
            </span>

            {notifications.length > 0 && (
              <button
                onClick={clearAll}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  background: 'rgba(193,64,61,0.08)', color: 'var(--crimson)',
                  border: '2px solid rgba(193,64,61,0.2)', borderRadius: 16,
                  padding: '0.45rem 0.9rem', fontSize: '0.7rem', fontWeight: 800,
                  textTransform: 'uppercase', letterSpacing: '0.08em', cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(193,64,61,0.15)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(193,64,61,0.08)'; }}
              >
                <Trash2 size={13} /> Clear all
              </button>
            )}
          </div>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <AnimatePresence mode="popLayout">
            {notifications.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="empty-feed"
              >
                <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1.25rem' }}>
                  <Droplets style={{ color: 'rgba(90,122,107,0.2)' }} size={64} />
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(90,122,107,0.06)', borderRadius: '50%', filter: 'blur(16px)' }} />
                </div>
                <p style={{ fontWeight: 600, color: 'rgba(90,122,107,0.65)', fontSize: '1rem', fontStyle: 'italic' }}>
                  {connected
                    ? 'Listening for emergency alerts… You\'ll be notified the moment a hospital near you needs help.'
                    : 'Connecting to live feed…'}
                </p>
                <p style={{ color: 'rgba(90,122,107,0.45)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  Toggle availability above to be matched with requests.
                </p>
              </motion.div>
            ) : (
              notifications.map(n => (
                <NotificationCard key={`${n.requestId}-${n.receivedAt}`} notif={n} onDismiss={dismiss} />
              ))
            )}
          </AnimatePresence>
        </div>
      </section>
    </motion.div>
  );
};

// ── HospitalView ─────────────────────────────────────────────────────────────
const HospitalView = ({ navigate }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.75 }}
    style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
  >
    {/* Broadcast card + stat grid */}
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.75 }}
        className="broadcast-card"
        style={{ gridColumn: 'span 2' }}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 className="font-display" style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--cream)' }}>
            Broadcast Need
          </h2>
          <p style={{ color: 'rgba(253,248,243,0.8)', marginBottom: '2rem', fontSize: '1.05rem', fontWeight: 500, maxWidth: 380, lineHeight: 1.6 }}>
            Instantly alert all available donors within 5 km — WebSocket push the moment you submit.
          </p>
          <button onClick={() => navigate('/bloodForm')} className="cta-button">
            <PlusCircle size={22} />
            Create Emergency Alert
          </button>
        </div>
        <div style={{ position: 'absolute', right: -60, bottom: -60, opacity: 0.15 }}>
          <Droplets size={320} style={{ color: 'var(--cream)', transform: 'rotate(12deg)' }} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.35, duration: 0.75 }}
        className="organic-card"
        style={{ textAlign: 'center' }}
      >
        <div style={{ marginBottom: '1rem', padding: '0.875rem', background: 'linear-gradient(135deg, #fff, #F5F0EA)', borderRadius: 18, display: 'inline-block' }}>
          <Users style={{ color: 'var(--sage)' }} size={26} />
        </div>
        <div className="font-display" style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--forest)', lineHeight: 1 }}>—</div>
        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'rgba(90,122,107,0.6)', textTransform: 'uppercase', letterSpacing: '0.22em', marginTop: '0.5rem' }}>Accepted Donors</div>
        <div style={{ fontSize: '0.75rem', color: 'rgba(90,122,107,0.45)', marginTop: '0.35rem' }}>
          (Requires donor-acceptance API)
        </div>
      </motion.div>
    </section>

    {/* My Blood Requests */}
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.75 }}
      className="organic-card"
    >
      <h3 className="font-display" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--forest)', marginBottom: '1.5rem' }}>
        My Blood Requests
      </h3>
      <div className="empty-feed">
        <Droplets style={{ color: 'rgba(90,122,107,0.2)', marginBottom: '1rem' }} size={44} />
        <p style={{ fontWeight: 600, color: 'rgba(90,122,107,0.6)' }}>Request history coming soon.</p>
        <p style={{ fontSize: '0.85rem', marginTop: '0.4rem', color: 'rgba(90,122,107,0.45)' }}>
          Your submitted requests are saved in the database — a history endpoint is planned for a future phase.
        </p>
      </div>
    </motion.section>
  </motion.div>
);

// ── Root component ────────────────────────────────────────────────────────────
const RescueBlood = () => {
  const apiUrl = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  const [isAvailable, setIsAvailable] = useState(false);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  const userRole = localStorage.getItem('role') || 'guest';
  const userId = localStorage.getItem('userId');

  // ── toggle availability — uses Axios instance (JWT auto-attached) ──────────
  const toggleAvailability = async (e) => {
    e?.preventDefault(); e?.stopPropagation();
    if (availabilityLoading || !userId) return;

    try {
      setAvailabilityLoading(true);
      const newStatus = !isAvailable;
      setIsAvailable(newStatus); // Optimistic
      await api.put('/api/user/availability', { id: Number(userId), available: newStatus });
    } catch {
      setIsAvailable(prev => !prev); // Rollback
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const handleLogout = () => {
    ['token', 'userId', 'role', 'userName'].forEach((key) => localStorage.removeItem(key));
    navigate('/auth');
  };

  return (
    <div className="app-container">
      <nav>
        <button type="button" className="logo-container" onClick={() => navigate('/')}>
          <div className="logo-icon">
            <Droplets className="text-cream" size={24} />
          </div>
          <span className="logo-text">Savify</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {userRole !== 'guest' ? (
            <div className="nav-user">
              <p className="nav-user-name">{localStorage.getItem('userName')}</p>
              <button onClick={handleLogout} className="nav-button" title="Logout">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button onClick={() => navigate('/auth')} className="signin-button">
              Sign In
            </button>
          )}
        </div>
      </nav>

      <main>
        {userRole === 'donor' && (
          <DonorView
            isAvailable={isAvailable}
            availabilityLoading={availabilityLoading}
            onToggle={toggleAvailability}
            userId={userId}
          />
        )}

        {userRole === 'hospital' && <HospitalView navigate={navigate} />}

        {userRole === 'guest' && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            style={{ textAlign: 'center', padding: '6rem 2rem' }}
          >
            <motion.h1
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 1 }}
              className="font-display"
              style={{ margin: 0 }}
            >
              <span style={{ display: 'block', fontSize: 'clamp(3.5rem, 10vw, 7rem)', fontWeight: 800, color: 'var(--forest)', lineHeight: 0.9, marginBottom: '0.5rem' }}>
                Kindness in
              </span>
              <span style={{ display: 'block', fontSize: 'clamp(3.5rem, 10vw, 7rem)', fontWeight: 800, color: 'var(--crimson)', lineHeight: 0.9, marginBottom: '2.5rem' }}>
                Every Drop
              </span>
            </motion.h1>
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              onClick={() => navigate('/auth')}
              className="cta-button"
              style={{ fontSize: '1rem', padding: '1.35rem 2.75rem' }}
            >
              <Heart size={20} />
              Start Saving Lives
            </motion.button>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default RescueBlood;
