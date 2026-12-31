import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';

const APOLOGY_TEXT =
  'Zainab, I am sorry from the bottom of my heart for every fight we had in 2026. If anything I said or did hurt you, please forgive me.';

export default function ApologySection({ onNext }) {
  const [displayedLength, setDisplayedLength] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);

  const isDone = displayedLength >= APOLOGY_TEXT.length;

  useEffect(() => {
    setDisplayedLength(0);
    let current = 0;

    const tick = () => {
      current += 1;
      setDisplayedLength(current);
      if (current >= APOLOGY_TEXT.length) {
        return;
      }
      const ch = APOLOGY_TEXT[current - 1];
      const pause = ch === '.' ? 460 : ch === ',' ? 230 : 38;
      timer = window.setTimeout(tick, pause);
    };

    let timer = window.setTimeout(tick, 380);
    return () => window.clearTimeout(timer);
  }, [replaySeed]);

  const handleSkip = () => {
    if (!isDone) {
      setDisplayedLength(APOLOGY_TEXT.length);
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
      <span className="eyebrow">From My Heart</span>
      <h2 className="script-title">I&apos;m Truly Sorry</h2>

      <div
        className="glass-card letter-card"
        onClick={handleSkip}
        role="presentation"
        title={!isDone ? 'Tap to reveal the full message' : undefined}
      >
        <div className="gold-divider" aria-hidden="true">
          <Heart size={14} fill="currentColor" />
        </div>

        <p className="typewriter-text" aria-label={APOLOGY_TEXT}>
          <span>{APOLOGY_TEXT.slice(0, displayedLength)}</span>
          <span className="typewriter-cursor" aria-hidden="true" />
        </p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isDone ? 1 : 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="gold-divider" aria-hidden="true">
            <span style={{ fontSize: '0.75rem', letterSpacing: '0.2em' }}>✦</span>
          </div>
          <p className="letter-signature">Always yours</p>
        </motion.div>
      </div>

      <motion.div
        className="btn-next-wrap"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: isDone ? 1 : 0.45, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <button type="button" className="btn-primary" onClick={onNext}>
          Next ❤️
        </button>

        {isDone ? (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setReplaySeed((s) => s + 1)}
          >
            <RotateCcw size={13} />
            Read it again
          </button>
        ) : (
          <button type="button" className="btn-ghost" onClick={handleSkip}>
            Show full note
          </button>
        )}
      </motion.div>
    </motion.section>
  );
}
