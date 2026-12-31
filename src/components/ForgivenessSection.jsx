import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, Loader2, Mail } from 'lucide-react';

const MAX_MESSAGE_LENGTH = 1000;

function launchCelebration() {
  const colors = ['#f27c9b', '#ff8fb1', '#e6c280', '#f5dfb0', '#fff5f1', '#c9466e'];
  const heartShape =
    typeof confetti.shapeFromPath === 'function'
      ? confetti.shapeFromPath({
          path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
        })
      : null;

  // Center heart burst
  confetti({
    particleCount: 80,
    spread: 86,
    origin: { y: 0.56 },
    colors,
    shapes: heartShape ? [heartShape, 'circle'] : ['circle'],
    scalar: heartShape ? 1.35 : 1.05,
  });

  // Side cannons
  const end = Date.now() + 2600;
  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 58,
      origin: { x: 0, y: 0.72 },
      colors,
      shapes: heartShape ? [heartShape, 'circle'] : ['circle'],
      scalar: heartShape ? 1.15 : 0.95,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 58,
      origin: { x: 1, y: 0.72 },
      colors,
      shapes: heartShape ? [heartShape, 'circle'] : ['circle'],
      scalar: heartShape ? 1.15 : 0.95,
    });

    if (Date.now() < end) {
      window.requestAnimationFrame(frame);
    }
  };
  frame();
}

export default function ForgivenessSection({ onNext }) {
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(null); // 'yes' | 'think' | null
  const [choice, setChoice] = useState(null);
  const [savedOk, setSavedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showHeartShower, setShowHeartShower] = useState(false);

  const showerHearts = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: `${(i * 4.5 + 3) % 94}%`,
        delay: (i % 7) * 0.14,
        duration: 2.2 + (i % 5) * 0.35,
        size: 16 + (i % 4) * 8,
        symbol: i % 3 === 0 ? '💖' : i % 3 === 1 ? '❤️' : '✨',
      })),
    []
  );

  const submitChoice = async (selectedChoice) => {
    setSubmitting(selectedChoice);
    setErrorMsg('');

    try {
      const response = await fetch('/api/response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          choice: selectedChoice,
          message: message.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Could not send your reply right now.');
      }

      setSavedOk(true);
      setChoice(selectedChoice);

      if (selectedChoice === 'yes') {
        setShowHeartShower(true);
        launchCelebration();
      }
    } catch (err) {
      setErrorMsg(
        err.message ||
          'Could not reach the server to save your reply. Please try again.'
      );
      // Still let Zainab experience the heartfelt moment if she prefers to move on
      setChoice(selectedChoice);
      setSavedOk(false);
      if (selectedChoice === 'yes') {
        setShowHeartShower(true);
        launchCelebration();
      }
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <motion.section
      className="story-stage"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -22 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {showHeartShower && (
        <div className="yes-hearts-burst" aria-hidden="true">
          {showerHearts.map((item) => (
            <motion.span
              key={item.id}
              style={{
                position: 'absolute',
                left: item.left,
                bottom: '-30px',
                fontSize: item.size,
              }}
              initial={{ y: 0, opacity: 0, scale: 0.5 }}
              animate={{ y: '-115vh', opacity: [0, 1, 1, 0], scale: [0.6, 1.1, 1] }}
              transition={{
                duration: item.duration,
                delay: item.delay,
                ease: 'easeOut',
              }}
            >
              {item.symbol}
            </motion.span>
          ))}
        </div>
      )}

      <span className="eyebrow">One Question</span>
      <h2 className="script-title">Will you forgive me? 🥺</h2>

      <div className="glass-card forgiveness-card">
        <AnimatePresence mode="wait">
          {!choice ? (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <p className="script-subtitle">
                No pressure at all — just be honest with your heart.
              </p>

              <div className="message-field">
                <label htmlFor="zainab-message" className="message-label">
                  <span>Write a note for me (optional)</span>
                  <span>
                    {message.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                </label>
                <textarea
                  id="zainab-message"
                  className="message-textarea"
                  placeholder="Write anything you want to tell me..."
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={Boolean(submitting)}
                />
              </div>

              <div className="choice-buttons">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => submitChoice('yes')}
                  disabled={Boolean(submitting)}
                >
                  {submitting === 'yes' ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      Sending...
                    </>
                  ) : (
                    'Yes, I forgive you ❤️'
                  )}
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => submitChoice('think')}
                  disabled={Boolean(submitting)}
                >
                  {submitting === 'think' ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      Sending...
                    </>
                  ) : (
                    'Let me think 🙈'
                  )}
                </button>
              </div>

              <p className="reply-note">
                <Mail size={14} color="#e6c280" />
                <span>Your reply will be sent to me 💌</span>
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="outcome"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className={`response-outcome ${
                  choice === 'yes' ? 'response-outcome--yes' : ''
                }`}
              >
                <div className="response-outcome__icon" aria-hidden="true">
                  {choice === 'yes' ? '💖' : '🤍'}
                </div>

                {choice === 'yes' ? (
                  <p className="response-outcome__text">
                    Thank you for forgiving me, Zainab. You just made my entire
                    2027 brighter. I love you more than words can say. ❤️
                  </p>
                ) : (
                  <p className="response-outcome__text">
                    That&apos;s okay, take all the time you need. I&apos;m right here.
                  </p>
                )}

                {savedOk ? (
                  <div className="saved-badge">
                    <Check size={13} />
                    <span>Your reply has been sent to me 💌</span>
                  </div>
                ) : errorMsg ? (
                  <div className="error-banner" role="alert">
                    {errorMsg}{' '}
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ color: '#f5dfb0', padding: '2px 8px', textDecoration: 'underline' }}
                      onClick={() => submitChoice(choice)}
                    >
                      Retry
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="btn-next-wrap" style={{ marginTop: 24 }}>
                <button type="button" className="btn-primary" onClick={onNext}>
                  Next ❤️
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setChoice(null);
                    setErrorMsg('');
                  }}
                >
                  Change my reply
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
