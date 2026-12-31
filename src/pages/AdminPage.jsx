import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import AmbientEffects from '../components/AmbientEffects';

const SESSION_KEY = 'for_zainab_admin_key';

function formatTimestamp(iso) {
  if (!iso) return 'Unknown time';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown time';
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function AdminPage({ onNavigateHome }) {
  const [adminKey, setAdminKey] = useState('');
  const [activeKey, setActiveKey] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [showKey, setShowKey] = useState(false);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchResponses = useCallback(async (keyToUse) => {
    if (!keyToUse) return false;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/response', {
        method: 'GET',
        headers: {
          'x-admin-key': keyToUse,
        },
        cache: 'no-store',
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        setActiveKey('');
        setResponses([]);
        try {
          sessionStorage.removeItem(SESSION_KEY);
        } catch {
          // ignore storage errors
        }
        setError('Invalid admin key. Please try again.');
        return false;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Could not load responses.');
      }

      setResponses(Array.isArray(data.responses) ? data.responses : []);
      setActiveKey(keyToUse);
      try {
        sessionStorage.setItem(SESSION_KEY, keyToUse);
      } catch {
        // ignore storage errors
      }
      return true;
    } catch (err) {
      setError(err.message || 'Network error while fetching responses.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeKey && responses.length === 0) {
      fetchResponses(activeKey);
    }
    // Run only on initial mount if a session key exists
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = adminKey.trim();
    if (!trimmed) {
      setError('Please enter your admin key.');
      return;
    }
    const ok = await fetchResponses(trimmed);
    if (ok) {
      setAdminKey('');
    }
  };

  const handleLock = () => {
    setActiveKey('');
    setResponses([]);
    setAdminKey('');
    setError('');
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const yesCount = responses.filter((r) => r.choice === 'yes').length;
  const thinkCount = responses.filter((r) => r.choice === 'think').length;

  return (
    <>
      <AmbientEffects reducedDensity />

      <main className="admin-shell">
        <div className="admin-container">
          {!activeKey ? (
            <div className="admin-login-wrap">
              <motion.div
                className="glass-card admin-login-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    margin: '0 auto 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(230, 194, 128, 0.14)',
                    border: '1px solid rgba(230, 194, 128, 0.36)',
                    color: '#f5dfb0',
                  }}
                >
                  <Lock size={20} />
                </div>

                <h1 className="script-title" style={{ fontSize: '2.5rem' }}>
                  Zainab&apos;s Replies
                </h1>
                <p className="script-subtitle" style={{ fontSize: '1.05rem' }}>
                  Enter your secret admin key to view her responses.
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="admin-input-wrap">
                    <input
                      type={showKey ? 'text' : 'password'}
                      className="admin-input"
                      placeholder="Enter ADMIN_KEY"
                      value={adminKey}
                      onChange={(e) => setAdminKey(e.target.value)}
                      autoComplete="off"
                      aria-label="Admin key"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      className="admin-eye-btn"
                      onClick={() => setShowKey((s) => !s)}
                      aria-label={showKey ? 'Hide admin key' : 'Show admin key'}
                    >
                      {showKey ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>

                  {error && (
                    <div className="error-banner" role="alert">
                      {error}
                    </div>
                  )}

                  <div className="btn-next-wrap" style={{ marginTop: 20 }}>
                    <button
                      type="submit"
                      className="btn-primary"
                      style={{ width: '100%' }}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={16} className="spin" />
                          Unlocking...
                        </>
                      ) : (
                        'Unlock Responses'
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={onNavigateHome}
                    >
                      <ArrowLeft size={14} />
                      Back to site
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="admin-header">
                <div>
                  <span className="eyebrow" style={{ marginBottom: 4 }}>
                    Private Inbox
                  </span>
                  <h1 className="script-title" style={{ fontSize: '2.55rem', marginBottom: 0 }}>
                    Her Responses 💌
                  </h1>
                </div>

                <div className="admin-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ minHeight: 42, padding: '8px 16px', fontSize: '0.86rem' }}
                    onClick={() => fetchResponses(activeKey)}
                    disabled={loading}
                  >
                    <RefreshCw size={14} className={loading ? 'spin' : ''} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={handleLock}
                  >
                    <LogOut size={15} />
                    Lock
                  </button>
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{responses.length}</div>
                  <div className="stat-label">Total</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{yesCount}</div>
                  <div className="stat-label">Yes ❤️</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{thinkCount}</div>
                  <div className="stat-label">Thinking 🙈</div>
                </div>
              </div>

              {error && (
                <div className="error-banner" style={{ marginBottom: 16 }} role="alert">
                  {error}
                </div>
              )}

              {loading && responses.length === 0 ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: 40 }}>
                  <Loader2 size={24} className="spin" color="#e6c280" />
                  <p className="script-subtitle" style={{ marginTop: 12 }}>
                    Checking for her reply...
                  </p>
                </div>
              ) : responses.length === 0 ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: 44 }}>
                  <p className="script-subtitle">
                    No responses yet. When Zainab replies, her answer and note will appear right here. 💌
                  </p>
                </div>
              ) : (
                <div className="responses-list">
                  {responses.map((item) => (
                    <article key={item.id} className="response-item">
                      <div className="response-item__top">
                        <span
                          className={`choice-pill ${
                            item.choice === 'yes'
                              ? 'choice-pill--yes'
                              : 'choice-pill--think'
                          }`}
                        >
                          {item.choice === 'yes'
                            ? 'Yes, I forgive you ❤️'
                            : 'Let me think 🙈'}
                        </span>
                        <span className="response-time">
                          {formatTimestamp(item.createdAt)}
                        </span>
                      </div>

                      {item.message ? (
                        <p className="response-message">{item.message}</p>
                      ) : (
                        <p className="response-message response-message--empty">
                          No message attached.
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}

              <div style={{ marginTop: 28, textAlign: 'center' }}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={onNavigateHome}
                >
                  <ArrowLeft size={14} />
                  Back to main page
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </>
  );
}
